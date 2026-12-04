import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const pagePath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/mirror/page-body.html",
);

let html = fs.readFileSync(pagePath, "utf8");
html = html.replaceAll(
  "From games to live — to return year after year",
  "A showcase of real products — from games to platforms",
);
html = html.replaceAll('href="/apartments/"', 'href="#"');
html = html.replaceAll('href="/contact/"', 'href="#"');
fs.writeFileSync(pagePath, html);
console.log("leftovers fixed");
