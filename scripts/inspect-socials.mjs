import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "src/mirror/page-body.html"), "utf8");

const needles = [
  "social-cms_list",
  "w-dyn-items",
  "form_success_desc",
  "Linkedin",
  "LinkedIn",
  "facebook.com",
  "instagram.com",
  "Contact",
];
for (const n of needles) {
  let i = 0;
  const hits = [];
  while ((i = html.indexOf(n, i)) !== -1 && hits.length < 5) {
    hits.push(i);
    i += n.length;
  }
  console.log(n, hits);
}

const i = html.indexOf('class="social-cms_list');
console.log("slice around social-cms_list class:", JSON.stringify(html.slice(i, i + 120)));
const j = html.lastIndexOf("social-cms_list w-dyn");
console.log("last social-cms_list w-dyn", j, JSON.stringify(html.slice(j, j + 80)));
