import fs from "fs";
const h = fs.readFileSync(
  new URL("../src/mirror/page-body.html", import.meta.url),
  "utf8",
);
const i = h.indexOf('class="hero-s_title');
console.log(h.slice(i, i + 2200));
console.log("\n--- modal open class ---");
console.log(
  [...h.matchAll(/\.modal[^{]*\{[^}]{0,200}/g)].slice(0, 3).map((m) => m[0]),
);
console.log("\n--- footer modal btn ---");
const f = h.indexOf("data-adimi-footer");
console.log(h.slice(f, f + 900));
