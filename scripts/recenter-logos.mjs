import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const imagesDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../public/assets/images",
);
const pagePath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/mirror/page-body.html",
);

async function recenter(srcName, outName) {
  const src = path.join(imagesDir, srcName);
  if (!fs.existsSync(src)) {
    console.log("missing", srcName);
    return null;
  }
  const meta = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data, info } = meta;
  let minX = info.width,
    minY = info.height,
    maxX = 0,
    maxY = 0;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const a = data[(y * info.width + x) * info.channels + 3];
      if (a > 12) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  const contentW = maxX - minX + 1;
  const contentH = maxY - minY + 1;
  console.log(srcName, {
    canvas: `${info.width}x${info.height}`,
    content: `${contentW}x${contentH}`,
    pads: [minX, info.width - 1 - maxX, minY, info.height - 1 - maxY],
  });

  const side = Math.max(contentW, contentH);
  const margin = Math.round(side * 0.1);
  const canvas = side + margin * 2;
  const extract = await sharp(src)
    .extract({ left: minX, top: minY, width: contentW, height: contentH })
    .resize({
      width: side,
      height: side,
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .toBuffer();

  const outBuf = await sharp({
    create: {
      width: canvas,
      height: canvas,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: extract, left: margin, top: margin }])
    .webp({ quality: 92, alphaQuality: 100 })
    .toBuffer();

  const out = path.join(imagesDir, outName);
  fs.writeFileSync(out, outBuf);
  console.log("wrote", outName, `${(outBuf.length / 1024).toFixed(1)}KB`);
  return outName;
}

const map = [
  ["adimi-logo-white-opt.webp", "adimi-logo-white-c.webp"],
  ["adimi-logo-blue-opt.webp", "adimi-logo-blue-c.webp"],
  ["adimi-logo-orange-opt.webp", "adimi-logo-orange-c.webp"],
];

let page = fs.readFileSync(pagePath, "utf8");
for (const [src, out] of map) {
  await recenter(src, out);
  page = page.split(`/assets/images/${src}`).join(`/assets/images/${out}`);
}
fs.writeFileSync(pagePath, page);
console.log("page refs updated");
