/* eslint-disable @typescript-eslint/no-require-imports -- Build-only asset preparation. */
const {
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} = require('node:fs');
const { createHash } = require('node:crypto');
const path = require('node:path');

function assertRegularOrMissing(filePath) {
  if (existsSync(filePath) && lstatSync(filePath).isSymbolicLink()) {
    throw new Error(`Refusing symlink in prepareCppWorker: ${path.basename(filePath)}`);
  }
}

function prepareCppWorker(root) {
  const publicDir = path.join(root, 'public');
  const sourcePath = path.join(publicDir, 'cpp-worker.js');
  assertRegularOrMissing(sourcePath);
  const bytes = readFileSync(sourcePath);
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 20);
  const filename = `cpp-worker-${hash}.js`;
  const asset = { path: `/${filename}` };

  // Prune stale hashed worker copies so public/ stays clean across edits.
  for (const entry of readdirSync(publicDir)) {
    if (/^cpp-worker-[0-9a-f]{20}\.js$/.test(entry) && entry !== filename) {
      try {
        unlinkSync(path.join(publicDir, entry));
      } catch {
        /* Ignore locked or already deleted file. */
      }
    }
  }

  const destPath = path.join(publicDir, filename);
  assertRegularOrMissing(destPath);
  if (!existsSync(destPath) || !readFileSync(destPath).equals(bytes)) {
    writeFileSync(destPath, bytes);
  }

  const manifestPath = path.join(root, 'src/lib/cpp-worker-asset.json');
  const manifestText = JSON.stringify(asset) + '\n';
  assertRegularOrMissing(manifestPath);
  if (!existsSync(manifestPath) || readFileSync(manifestPath, 'utf8') !== manifestText) {
    writeFileSync(manifestPath, manifestText);
  }
  return asset;
}

if (require.main === module) {
  console.log(prepareCppWorker(path.resolve(__dirname, '..')));
}

module.exports = { prepareCppWorker };
