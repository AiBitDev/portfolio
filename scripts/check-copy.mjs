import fs from "fs";
const h = fs.readFileSync(
  new URL("../src/mirror/page-body.html", import.meta.url),
  "utf8",
);
const m = h.match(/preloader_a a-center">([^<]+)/);
console.log("preloader script:", m && m[1]);
console.log(
  "has Engineering shipping:",
  h.includes("Engineering ") && h.includes("shipping products"),
);
console.log("has Algeria:", (h.match(/>Algeria</g) || []).length);
console.log("has Portfolio:", (h.match(/>Portfolio</g) || []).length);
console.log("has Game Dev:", h.includes("Game Dev"));
console.log("has From games:", h.includes("From games"));
