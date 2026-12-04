import fs from "fs";
const h = fs.readFileSync(
  new URL("../src/mirror/page-body.html", import.meta.url),
  "utf8",
);

const toggles = [...h.matchAll(/data-adimi-theme-toggle/g)].length;
console.log("theme toggles", toggles);

const hero = h.indexOf("hero-s_title");
console.log("\n=== HERO TITLE ===\n", h.slice(hero, hero + 1800));

const git = h.indexOf('data-modal-cta-btn="book-a-call"');
console.log("\n=== GET IN TOUCH ===\n", h.slice(git - 40, git + 500));

const logoCss = h.indexOf("Header mark");
console.log("\n=== LOGO CSS ===\n", h.slice(logoCss, logoCss + 900));

console.log("\nfooter", h.includes("adimi-footer") || h.includes("data-adimi-footer"));
console.log("pins hide css", h.includes("pins-cms"));
console.log("hidden tabs", h.includes('hero-s_tabs" hidden'));
