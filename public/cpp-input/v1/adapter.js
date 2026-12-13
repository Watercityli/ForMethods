// JSPI + Non-JSPI cooperative replay bridge for the WASI guest.
// Compiler binaries and predefined execution stay unchanged.
import WASI, { WASIProcExit } from "./wasi.js";
import { Fd, Inode } from "./fd.js";
import * as wasi from "./wasi_defs.js";

const NEED_INPUT = Symbol("CPP_NEED_INPUT");

class ConsoleFd extends Fd {
  ino = Inode.issue_ino();
  constructor(rights) { super(); this.rights = rights; }
  fd_filestat_get() { return { ret: 0, filestat: new wasi.Filestat(this.ino, wasi.FILETYPE_CHARACTER_DEVICE, 0n) }; }
  fd_fdstat_get() {
    const fdstat = new wasi.Fdstat(wasi.FILETYPE_CHARACTER_DEVICE, 0);
    fdstat.fs_rights_base = BigInt(this.rights);
    return { ret: 0, fdstat };
  }
}

class Output extends ConsoleFd {
  decoder = new TextDecoder();
  constructor(write) { super(wasi.RIGHTS_FD_WRITE); this.write = write; }
  fd_write(bytes) { this.write(this.decoder.decode(bytes, { stream: true })); return { ret: 0, nwritten: bytes.length }; }
  finish() { this.write(this.decoder.decode()); }
}

async function executeInteractiveReplay(guestModule, artifact, { line, stdout, stderr }) {
  const supplied = [];
  let eof = false;
  const encoder = new TextEncoder();

  while (true) {
    const suppressUntil = supplied.length + (eof ? 1 : 0);
    let loaded = 0;
    let bytes = new Uint8Array(0);
    let offset = 0;
    let hitEof = false;

    const input = new ConsoleFd(wasi.RIGHTS_FD_READ);
    input.fd_read = (size) => {
      const data = bytes.subarray(offset, offset + size);
      offset += data.length;
      return { ret: 0, data };
    };
    const out = new Output((chunk) => {
      if (chunk && loaded >= suppressUntil) stdout(chunk);
    });
    const err = new Output((chunk) => {
      if (chunk && loaded >= suppressUntil) stderr(chunk);
    });

    const host = new WASI([artifact.fileName], ["PWD=/"], [input, out, err], { debug: false });
    const read = host.wasiImport.fd_read;
    host.wasiImport.fd_read = (fd, vectors, count, readCount) => {
      if (host.fds[fd] !== input || offset < bytes.length || hitEof) {
        return read(fd, vectors, count, readCount);
      }
      const view = new DataView(host.inst.exports.memory.buffer);
      const uCount = count >>> 0;
      const base = vectors >>> 0;
      if (uCount > 1024 || base + uCount * 8 > view.byteLength) {
        return read(fd, vectors, count, readCount);
      }
      let nonempty = false;
      for (let i = 0; i < uCount; i++) {
        if (view.getUint32(base + i * 8 + 4, true)) { nonempty = true; break; }
      }
      if (!nonempty) return read(fd, vectors, count, readCount);
      if (loaded < supplied.length) {
        bytes = encoder.encode(supplied[loaded++] + "\n");
        offset = 0;
        return read(fd, vectors, count, readCount);
      }
      if (eof) {
        loaded++;
        hitEof = true;
        bytes = new Uint8Array(0);
        offset = 0;
        return read(fd, vectors, count, readCount);
      }
      out.finish();
      err.finish();
      throw NEED_INPUT;
    };

    const instance = await WebAssembly.instantiate(guestModule, {
      wasi_snapshot_preview1: host.wasiImport,
      wasi_unstable: host.wasiImport,
    });
    host.inst = instance;

    let exitCode = 0;
    try {
      instance.exports._start();
      out.finish();
      err.finish();
      return { exitCode };
    } catch (error) {
      if (error === NEED_INPUT) {
        const text = await line();
        if (text === null) eof = true;
        else supplied.push(text);
        continue;
      }
      if (error instanceof WASIProcExit) {
        out.finish();
        err.finish();
        return { exitCode: error.code };
      }
      out.finish();
      err.finish();
      throw error;
    }
  }
}

export async function executeInteractive(artifact, { line, stdout, stderr }) {
  if (artifact.target !== "wasm32-wasi" || artifact.format !== "wasi-core-wasm")
    throw new Error("Unsupported C++ artifact.");

  const guestModule = artifact.wasm || await WebAssembly.compile(artifact.bytes);
  const hasJspi =
    typeof WebAssembly.Suspending === "function" && typeof WebAssembly.promising === "function";

  if (!hasJspi) {
    return executeInteractiveReplay(guestModule, artifact, { line, stdout, stderr });
  }

  let bytes = new Uint8Array(0), offset = 0, eof = false;
  const input = new ConsoleFd(wasi.RIGHTS_FD_READ);
  input.fd_read = size => {
    const data = bytes.subarray(offset, offset + size);
    offset += data.length;
    return { ret: 0, data };
  };
  const out = new Output(stdout), err = new Output(stderr);
  // Exactly stdin/stdout/stderr: no preopened host or in-memory directories.
  const host = new WASI([artifact.fileName], ["PWD=/"], [input, out, err], { debug: false });
  const read = host.wasiImport.fd_read;
  host.wasiImport.fd_read = new WebAssembly.Suspending((fd, vectors, count, readCount) => {
    const consume = () => read(fd, vectors, count, readCount);
    if (host.fds[fd] !== input || offset < bytes.length || eof) return consume();
    // A zero-length read does not request user input. Invalid pointers still trap.
    const view = new DataView(host.inst.exports.memory.buffer);
    const uCount = count >>> 0;
    const base = vectors >>> 0;
    if (uCount > 1024 || base + uCount * 8 > view.byteLength) return consume();
    let nonempty = false;
    for (let i = 0; i < uCount; i++) if (view.getUint32(base + i * 8 + 4, true)) { nonempty = true; break; }
    if (!nonempty) return consume();
    return line().then(text => {
      eof = text === null;
      bytes = new TextEncoder().encode(eof ? "" : text + "\n");
      offset = 0;
      return consume();
    });
  });
  const instance = await WebAssembly.instantiate(guestModule, {
    wasi_snapshot_preview1: host.wasiImport, wasi_unstable: host.wasiImport,
  });
  host.inst = instance;
  let exitCode = 0;
  try { await WebAssembly.promising(instance.exports._start)(); }
  catch (error) { if (error instanceof WASIProcExit) exitCode = error.code; else throw error; }
  finally {
    try { out.finish(); } catch { /* Ignore trailing flush after output limit. */ }
    try { err.finish(); } catch { /* Ignore trailing flush after output limit. */ }
  }
  return { exitCode };
}
