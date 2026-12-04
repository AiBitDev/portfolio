import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagePath = path.join(root, "src/mirror/page-body.html");
const indexPath = path.join(root, "index.html");

let html = fs.readFileSync(pagePath, "utf8");

const logoImg =
  '<img src="/assets/images/adimi-logo-white.webp" alt="Adimi Aimen" class="img contain" style="width:100%;height:100%;object-fit:contain" />';

const flowerStart = "M6.55544 9.1241";
let logoReplacements = 0;
while (html.includes(flowerStart)) {
  const pathIdx = html.indexOf(flowerStart);
  const svgStart = html.lastIndexOf("<svg", pathIdx);
  const svgEnd = html.indexOf("</svg>", pathIdx);
  if (svgStart === -1 || svgEnd === -1) break;
  html = html.slice(0, svgStart) + logoImg + html.slice(svgEnd + 6);
  logoReplacements += 1;
}
console.log("logos replaced:", logoReplacements);

const copyPairs = [
  [">Game Dev</div>", ">Algeria</div>"],
  [">Software</div>", ">Algeria</div>"],
  [">Products</div>", ">Portfolio</div>"],
  [">Engineer</div>", ">Portfolio</div>"],
  [
    "Adimi Aimen<br/>From games to products.",
    "Adimi Aimen<br/>Software Engineer.",
  ],
  [
    "Adimi Aimen<br/>Software Engineer.",
    "Adimi Aimen<br/>Software Engineer.",
  ],
  ["From games ", "Engineering "],
  ["Software ", "Engineering "],
  ["to products", "shipping products"],
  [">Engineer</span>", ">shipping products</span>"],
  [
    "A showcase of real products — from games to platforms",
    "An engineering journey — from learning to shipping products",
  ],
  [
    "An engineering journey — from learning to shipping products",
    "An engineering journey — from learning to shipping products",
  ],
  [
    "Selected projects that shaped me",
    "The path that shaped my engineering",
  ],
  [
    "The path that shaped my engineering",
    "The path that shaped my engineering",
  ],
  ["Evidence of the engineering journey", "A chapter of the journey"],
  ["A chapter of the journey", "A chapter of the journey"],
];

for (const [from, to] of copyPairs) {
  if (from === to) continue;
  const n = html.split(from).length - 1;
  html = html.split(from).join(to);
  if (n) console.log(`${n} × ${from.slice(0, 56)}`);
}

html = html.replaceAll(
  "Our sales manager will review your message and respond personally. We typically reply within one business day.",
  "Thanks for reaching out. I typically reply within one business day.",
);

// Preloader script under name should stay "Engineer" not "Portfolio"
html = html.replace(
  'class="a2 preloader_a a-center">Portfolio</div>',
  'class="a2 preloader_a a-center">Engineer</div>',
);

if (!html.includes("adimi-brand-css")) {
  html = html.replace(
    '<div data-barba="wrapper" class="transition-wrapper">',
    `<div data-barba="wrapper" class="transition-wrapper"><style id="adimi-brand-css">
:root{
  --_global-colors---brand-500--velvet-plum:#070d18 !important;
}
.theme_on-dark,
.theme_on-color,
.master-preloader,
.preloader,
.body{
  --_colors---other--bg:#070d18;
}
html, body.body {
  background-color:#070d18 !important;
}
.logo img,
.logo_symbol img {
  display:block;
  width:100%;
  height:100%;
  object-fit:contain;
}
</style>`,
  );
} else {
  // keep near-black blue override fresh
  html = html.replace(
    /--_global-colors---brand-500--velvet-plum:[^;]+;/,
    "--_global-colors---brand-500--velvet-plum:#070d18 !important;",
  );
}

fs.writeFileSync(pagePath, html);
console.log("page-body updated");

let index = fs.readFileSync(indexPath, "utf8");
if (!index.includes("adimi-theme-patches")) {
  index = index.replace(
    "</style>\n  </head>",
    `</style>
<style id="adimi-theme-patches">
  :root {
    --_global-colors---brand-500--velvet-plum: #070d18 !important;
  }
  html, body {
    background-color: #070d18 !important;
  }
</style>
  </head>`,
  );
  fs.writeFileSync(indexPath, index);
  console.log("index patches added");
} else {
  console.log("index already patched");
}
