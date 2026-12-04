import fs from "node:fs";

const path = new URL("../src/mirror/page-body.html", import.meta.url);
let html = fs.readFileSync(path, "utf8");

const roleOld = `<h3 class="hero-s_title h5 adimi-hero-roles"><span data-scroll-reveal="h" data-prevent-flicker="" class="a-role a-left"><div class="span" data-i18n="hero.role.left">Software Engineer</div></span><span data-scroll-reveal="h" data-prevent-flicker="" class="a-role a-right"><div class="span" data-i18n="hero.role.right">Flutter Developer</div></span></h3><div class="adimi-hero-tabs-sr" aria-hidden="true"><a hover-tab="" tabindex="-1" aria-hidden="true" data-tab-trigger="day" href="#" class="nav-item w-inline-block is-active"><span data-i18n="hero.day">by day</span></a><a hover-tab="" tabindex="-1" aria-hidden="true" data-tab-trigger="night" href="#" class="nav-item w-inline-block"><span data-i18n="hero.night">by night</span></a></div>`;

const roleNew = `<h3 class="hero-s_title h5 adimi-hero-roles"><span data-scroll-reveal="h" data-prevent-flicker="" class="a-role"><div class="span" data-i18n="hero.role">Software Engineer | Mobile &amp; Cross-Platform Development | Flutter, Kotlin &amp; Backend</div></span></h3><div class="adimi-hero-tabs-sr" aria-hidden="true"><div class="hero-s_tabs_divider" aria-hidden="true"></div><a hover-tab="" tabindex="-1" aria-hidden="true" data-tab-trigger="day" href="#" class="nav-item w-inline-block is-active"><span data-i18n="hero.day">by day</span></a><a hover-tab="" tabindex="-1" aria-hidden="true" data-tab-trigger="night" href="#" class="nav-item w-inline-block"><span data-i18n="hero.night">by night</span></a></div>`;

if (!html.includes(roleOld)) {
  console.error("role block not found");
  process.exit(1);
}
html = html.replace(roleOld, roleNew);
console.log("updated hero roles + restored tabs divider");

// AIBITDEV label → aibitdev.com (hero button only)
const btnLabelRe =
  /(<div data-magnetic-inner="" class="btn-circle_label">[\s\S]*?<div hover="text" class="l1")>AIBITDEV(<\/div><\/div><div class="nav-item_label_text is-2"><div hover="text" class="l1")>AIBITDEV(<\/div>)/;
if (!btnLabelRe.test(html)) {
  // looser fallback
  const count = (html.match(/>AIBITDEV</g) || []).length;
  console.log("strict btn label miss; AIBITDEV occurrences:", count);
  html = html.replace(
    /(<a hover-nav-item="" aria-label=")AIBITDEV(" href="https:\/\/www\.aibitdev\.com\/"[\s\S]*?<div hover="text" class="l1")>AIBITDEV(<\/div><\/div><div class="nav-item_label_text is-2"><div hover="text" class="l1")>AIBITDEV(<\/div>)/,
    '$1aibitdev.com$2>aibitdev.com$3>aibitdev.com$4',
  );
} else {
  html = html.replace(btnLabelRe, "$1>aibitdev.com$2>aibitdev.com$3");
}

// Also aria on overlay link
html = html.replace(
  /(<a aria-label=")AIBITDEV(" href="https:\/\/www\.aibitdev\.com\/" target="_blank" rel="noopener noreferrer" class="btn-circle_link)/,
  '$1aibitdev.com$2',
);
console.log("updated aibitdev.com labels");

// Theme toggle: restyle via CSS class marker (already has data-adimi-theme-toggle)
if (!html.includes("adimi-theme-toggle--pill")) {
  html = html.replaceAll(
    'class="adimi-theme-toggle" data-adimi-theme-toggle',
    'class="adimi-theme-toggle adimi-theme-toggle--pill" data-adimi-theme-toggle',
  );
  console.log("marked theme toggles as pill");
}

fs.writeFileSync(path, html);
console.log("done");
