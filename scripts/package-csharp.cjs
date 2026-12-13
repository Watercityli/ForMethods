/* eslint-disable @typescript-eslint/no-require-imports -- Runtime packaging tool. */
const fs = require('node:fs');
const path = require('node:path');
const { gzipSync } = require('node:zlib');
const { createHash } = require('node:crypto');

const root = path.resolve(__dirname, '..');
const framework = path.join(root, 'runtime/csharp/bin/Release/net10.0/publish/wwwroot/_framework');
const outputV1 = path.join(root, 'runtime/csharp/distribution/v1');
const publicV1 = path.join(root, 'public/csharp-runtime/v1');

fs.mkdirSync(outputV1, { recursive: true });
fs.mkdirSync(publicV1, { recursive: true });

// Remove old ForMethods.CSharp.*.dll.gz hash variants before writing new build output.
for (const dir of [outputV1, publicV1]) {
  if (!fs.existsSync(dir)) continue;
  for (const entry of fs.readdirSync(dir)) {
    if (/^ForMethods\.CSharp\..*\.dll(\.gz)?$/.test(entry)) {
      try {
        fs.unlinkSync(path.join(dir, entry));
      } catch {
        /* Ignore */
      }
    }
  }
}

const files = [];
function pack(name, bytes, compress) {
  const stored = compress ? `${name}.gz` : name;
  const contents = compress ? gzipSync(bytes, { level: 9 }) : bytes;
  for (const base of [outputV1, publicV1]) {
    const dest = path.join(base, stored);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, contents);
  }
  files.push({
    name,
    stored,
    bytes: contents.length,
    decodedBytes: bytes.length,
    sha256: createHash('sha256').update(contents).digest('hex'),
  });
}

function readRegularFile(filePath) {
  const stat = fs.lstatSync(filePath);
  if (stat.isSymbolicLink() || !stat.isFile()) {
    throw new Error(`Refusing non-regular file: ${filePath}`);
  }
  return fs.readFileSync(filePath);
}

for (const name of fs.readdirSync(framework)) {
  if (!/\.(js|wasm|dll|json)$/.test(name)) continue;
  pack(name, readRegularFile(path.join(framework, name)), /\.(dll|wasm)$/.test(name));
}

const refs = path.join(root, '.tools/dotnet/packs/Microsoft.NETCore.App.Ref/10.0.12/ref/net10.0');
const references = [
  'System.Runtime',
  'System.Console',
  'System.Collections',
  'System.Collections.Concurrent',
  'System.Linq',
  'System.Linq.Expressions',
  'System.Threading',
  'System.Threading.Tasks',
  'System.Runtime.Extensions',
  'System.Memory',
  'System.ObjectModel',
  'System.ComponentModel',
  'System.Text.RegularExpressions',
];

for (const name of references) {
  pack(`refs/${name}.dll`, readRegularFile(path.join(refs, `${name}.dll`)), true);
}
for (const name of ['LICENSE.txt', 'ThirdPartyNotices.txt']) {
  pack(name, readRegularFile(path.join(root, '.tools/dotnet', name)), false);
}
for (const name of fs.readdirSync(path.join(root, 'runtime/csharp/licenses'))) {
  pack(`licenses/${name}`, readRegularFile(path.join(root, 'runtime/csharp/licenses', name)), false);
}

const manifestText =
  JSON.stringify(
    {
      version: 'v1',
      runtime: '10.0.12',
      sdk: '10.0.401',
      language: 'C# 14',
      references: references.map((name) => `refs/${name}.dll`),
      files,
    },
    null,
    2,
  ) + '\n';

fs.writeFileSync(path.join(outputV1, 'manifest.json'), manifestText);
fs.writeFileSync(path.join(publicV1, 'manifest.json'), manifestText);

console.log(`Packaged ${files.length} files, ${files.reduce((sum, file) => sum + file.bytes, 0)} bytes.`);
