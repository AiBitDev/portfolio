import fs from "fs";
const h = fs.readFileSync(
  new URL("../src/mirror/page-body.html", import.meta.url),
  "utf8",
);

const pre = h.indexOf('data-preloader=""');
console.log("=== PRELOADER ===");
console.log(h.slice(pre, pre + 1800));

const modal = h.indexOf('data-modal-cta="book-a-call"');
console.log("\n=== CONTACT MODAL START ===");
console.log(h.slice(modal, modal + 2500));

const form = h.indexOf('id="book-a-call"');
console.log("\n=== FORM ===");
console.log(h.slice(form, form + 2000));
