// CV biçimlendirme ve veri yardımcıları

function parseSkills(text) {
  return String(text || "")
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseBullets(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((s) => s.trim().replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

function safeUrl(u) {
  const s = String(u || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  return "https://" + s;
}

if (typeof module !== "undefined") {
  module.exports = { parseSkills, parseBullets, safeUrl };
}
