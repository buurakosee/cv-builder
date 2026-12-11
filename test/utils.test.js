const assert = require("assert");
const { parseSkills, parseBullets, safeUrl } = require("../utils.js");

assert.deepStrictEqual(parseSkills("JavaScript, Python; Docker\nSQL"), ["JavaScript", "Python", "Docker", "SQL"]);
assert.deepStrictEqual(parseBullets("- Proje yönettim\n• Ekip kurdum\n\n  * Maliyet düşürdüm"), [
  "Proje yönettim",
  "Ekip kurdum",
  "Maliyet düşürdüm",
]);
assert.strictEqual(safeUrl("github.com/buurakosee"), "https://github.com/buurakosee");
assert.strictEqual(safeUrl("https://example.com"), "https://example.com");
assert.strictEqual(safeUrl(""), "");

console.log("CV utils testleri geçti ✓");
