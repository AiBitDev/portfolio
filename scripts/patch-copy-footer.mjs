import fs from "fs";

const p = new URL("../src/mirror/page-body.html", import.meta.url);
let h = fs.readFileSync(p, "utf8");

h = h.split("Explore AIBITDEV").join("AIBITDEV");

const footerStart = h.indexOf("data-adimi-footer");
if (footerStart !== -1) {
  const footerChunk = h.slice(footerStart);
  const cleaned = footerChunk.replace(
    /<a href="https:\/\/www\.clinyxa\.com\/"[^>]*>Clinyxa<\/a>\s*/,
    "",
  );
  h = h.slice(0, footerStart) + cleaned;
}

h = h.replace(
  ".hero-s_title.adimi-hero-roles .span {\n  color: var(--adimi-orange) !important;\n}",
  ".hero-s_title.adimi-hero-roles .span {\n  color: #fff !important;\n}",
);

fs.writeFileSync(p, h);

const footer = h.slice(h.indexOf("data-adimi-footer"));
console.log({
  exploreLeft: h.includes("Explore AIBITDEV"),
  aibitdevLabel: (h.match(/>AIBITDEV</g) || []).length,
  footerHasClinyxa: footer.includes("Clinyxa"),
  logoSize: h.includes("5.2rem"),
  alwaysWhiteLogo: h.includes("adimi-logo--white { opacity: 1 !important; }"),
});
