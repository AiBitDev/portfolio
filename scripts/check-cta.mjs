import fs from "fs";
const h = fs.readFileSync(
  new URL("../src/mirror/page-body.html", import.meta.url),
  "utf8",
);
const i = h.indexOf('aria-label="Explore AIBITDEV"');
console.log(h.slice(i, i + 500));
console.log("---");
console.log("Journey left?", h.includes("Explore the Journey") || h.includes("Explore the journey"));
console.log("Contact left?", h.includes("Contact"));
console.log("clinyxa.com", h.includes("clinyxa.com"));
console.log("aibitdev.com", h.includes("aibitdev.com"));
