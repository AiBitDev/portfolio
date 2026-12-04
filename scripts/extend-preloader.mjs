import fs from "fs";

const p = new URL(
  "../public/assets/vendor/slater/20164/60900.dc1620bc.js",
  import.meta.url,
);
let s = fs.readFileSync(p, "utf8");

if (!s.includes(".to({},{duration:durL+1})")) {
  if (!s.includes(".to({},{duration:durL})")) {
    throw new Error("intro pause marker not found");
  }
  s = s.replace(".to({},{duration:durL})", ".to({},{duration:durL+1})");
}

const shortMarker =
  '.set(t,{display:"none"}).fromTo(r,{opacity:0},{opacity:.05,duration:durL,ease:"Out"})';
const shortPatched =
  '.set(t,{display:"none"}).to({},{duration:1}).fromTo(r,{opacity:0},{opacity:.05,duration:durL,ease:"Out"})';

if (!s.includes(shortPatched)) {
  if (!s.includes(shortMarker)) {
    throw new Error("short preloader marker not found");
  }
  s = s.replace(shortMarker, shortPatched);
}

fs.writeFileSync(p, s);
console.log({
  intro: s.includes(".to({},{duration:durL+1})"),
  short: s.includes(shortPatched),
});
