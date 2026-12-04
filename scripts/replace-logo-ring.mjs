import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const pagePath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/mirror/page-body.html",
);

let html = fs.readFileSync(pagePath, "utf8");

const deskRing = `<svg width="100%" height="100%" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <path id="adimi-logo-circle-desk" d="M 60,60 m -46,0 a 46,46 0 1,1 92,0 a 46,46 0 1,1 -92,0" />
  </defs>
  <text font-size="7.2" letter-spacing="1.6" fill="currentColor" font-family="Maison Neue, sans-serif">
    <textPath href="#adimi-logo-circle-desk" startOffset="0%">ADIMI AIMEN · SOFTWARE ENGINEER · ADIMI AIMEN · SOFTWARE ENGINEER ·</textPath>
  </text>
</svg>`;

const mobRing = `<svg width="100%" height="100%" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <path id="adimi-logo-circle-mob" d="M 40,40 m -31,0 a 31,31 0 1,1 62,0 a 31,31 0 1,1 -62,0" />
  </defs>
  <text font-size="5.2" letter-spacing="1.1" fill="currentColor" font-family="Maison Neue, sans-serif">
    <textPath href="#adimi-logo-circle-mob" startOffset="0%">ADIMI AIMEN · ENGINEER · ADIMI AIMEN · ENGINEER ·</textPath>
  </text>
</svg>`;

function replaceEmbed(html, className, viewBox, replacement) {
  const marker = `<div class="${className} w-embed"><svg width="100%" height="100%" viewBox="${viewBox}"`;
  let count = 0;
  let from = 0;
  while (true) {
    const start = html.indexOf(marker, from);
    if (start === -1) break;
    const svgStart = html.indexOf("<svg", start);
    const svgEnd = html.indexOf("</svg>", svgStart);
    if (svgEnd === -1) break;
    const end = svgEnd + "</svg>".length;
    html = html.slice(0, svgStart) + replacement + html.slice(end);
    count += 1;
    from = svgStart + replacement.length;
  }
  console.log(`${count} × ${className}`);
  return html;
}

html = replaceEmbed(html, "header-logo_bg b-desk", "0 0 120 120", deskRing);
html = replaceEmbed(html, "header-logo_bg b-mob", "0 0 80 80", mobRing);

fs.writeFileSync(pagePath, html);
console.log("logo rings updated");
