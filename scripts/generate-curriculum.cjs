/* eslint-disable @typescript-eslint/no-require-imports -- Node-only generated summary-index tooling. */
const { root } = require("./curriculum-loader.cjs");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { generateCurriculum } = require("../src/curriculum/generate.ts");
const { assertCurriculum } = require("../src/curriculum/validation.ts");
const { projectHome } = require("../src/curriculum/projections.ts");
const legacyCompatibility = require("../src/curriculum/legacy-compatibility.json");
const checking = process.argv.includes("--check");
const curricula = generateCurriculum();
for (const [technology, curriculum] of Object.entries(curricula)) {
  assertCurriculum(curriculum, undefined, legacyCompatibility[technology]);
  const target = path.join(root, "src", "curriculum", "indexes", `${technology}.json`);
  const serialized = JSON.stringify(curriculum) + "\n";
  if (checking) assert.equal(fs.readFileSync(target, "utf8"), serialized, `${technology}: generated discovery index is stale; run npm run curriculum:generate`);
  else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== serialized) fs.writeFileSync(target, serialized);
  }
  console.log(`${technology}: ${curriculum.topics.length} topics, ${curriculum.chapters.length} chapters, ${curriculum.categories.length} primary categories; ${Buffer.byteLength(serialized)} lightweight bytes${checking ? " (current)" : ""}`);
  const homeTarget = path.join(root, "src", "curriculum", "indexes", "home", `${technology}.json`);
  const homeSerialized = JSON.stringify(projectHome(curriculum)) + "\n";
  if (checking) assert.equal(fs.readFileSync(homeTarget, "utf8"), homeSerialized, `${technology}: generated Home view is stale`);
  else {
    fs.mkdirSync(path.dirname(homeTarget), { recursive: true });
    if (!fs.existsSync(homeTarget) || fs.readFileSync(homeTarget, "utf8") !== homeSerialized) fs.writeFileSync(homeTarget, homeSerialized);
  }
}
