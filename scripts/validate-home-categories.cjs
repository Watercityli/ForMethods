/* eslint-disable @typescript-eslint/no-require-imports -- Real Node SSR avoids Playwright's component-test React shim. */
require('./curriculum-loader.cjs');
const fs = require('node:fs');
const ts = require('typescript');
const assert = require('node:assert/strict');
require.extensions['.tsx'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
}).outputText, filename);
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { HomeCategoryGrid } = require('../src/components/technology-home-primitives.tsx');
const curriculum = require('../src/curriculum/indexes/python.json');
const topics = curriculum.categories.map(category => ({ id: category.id, title: category.title.en, summary: category.summary.en, symbol: category.symbol ?? '', href: `/explore?type=${category.id}` }));
for (const count of [1, 2, topics.length]) {
  const html = renderToStaticMarkup(createElement(HomeCategoryGrid, { topics: topics.slice(0, count), entries: [], guided: [], entryLabel: 'topics' }));
  assert.equal((html.match(/class="type-card /g) ?? []).length, Math.min(count, 2));
  assert.equal(html.includes('aria-expanded="false"'), count > 2);
  if (count > 2) assert.ok(!html.includes('/explore?type=advanced'));
}
console.log('PASS: short taxonomies have no toggle; compact SSR mounts two cards and omits the long category tail.');
