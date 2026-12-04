import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagePath = path.join(root, "src/mirror/page-body.html");
const indexPath = path.join(root, "index.html");

let html = fs.readFileSync(pagePath, "utf8");

// Nuke ERA social items by href
html = html.replace(
  /<div role="listitem" class="social-cms_list_item w-dyn-item"><a aria-label="Facebook"[\s\S]*?<\/a><\/div>/g,
  "",
);
html = html.replace(
  /<div role="listitem" class="social-cms_list_item w-dyn-item"><a aria-label="Instagram"[\s\S]*?<\/a><\/div>/g,
  "",
);
html = html.replace(
  /<div role="listitem" class="social-cms_list_item w-dyn-item"><a aria-label="YouTube"[\s\S]*?<\/a><\/div>/g,
  "",
);

// Ensure LinkedIn exists once
if (!html.includes("linkedin.com/in/aimen-abderrahmane-adimi")) {
  console.warn("LinkedIn missing from page — check modal copy");
}

// If LinkedIn social button missing, inject before form_success
if (!html.includes('aria-label="LinkedIn"')) {
  const item = `<div role="listitem" class="social-cms_list_item w-dyn-item"><a aria-label="LinkedIn" hover-social="" href="https://www.linkedin.com/in/aimen-abderrahmane-adimi/" target="_blank" rel="noopener noreferrer" class="social-btn w-inline-block"><div hover="ico" class="ico-16"><div class="ico w-embed"><svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.94 8.5H3.75V20.25H6.94V8.5ZM5.345 7.02C6.4 7.02 7.25 6.155 7.25 5.085C7.25 4.015 6.4 3.15 5.345 3.15C4.29 3.15 3.44 4.015 3.44 5.085C3.44 6.155 4.29 7.02 5.345 7.02ZM20.25 20.25H17.07V14.55C17.07 13.19 17.045 11.44 15.2 11.44C13.33 11.44 13.045 12.915 13.045 14.45V20.25H9.86V8.5H12.915V10.105H12.955C13.38 9.295 14.41 8.44 15.95 8.44C19.155 8.44 20.25 10.555 20.25 13.92V20.25Z" fill="currentColor"/></svg></div></div><div class="social-btn_label"><div class="l1">LinkedIn</div></div></a></div>`;
  html = html.replace(
    '<div class="social-cms_list w-dyn-items">',
    `<div class="social-cms_list w-dyn-items">${item}`,
  );
}

fs.writeFileSync(pagePath, html);

let index = fs.readFileSync(indexPath, "utf8");
// Replace bloated ERA JSON-LD with simple Person schema
const schema = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Adimi Aimen Abderrahmane",
  "jobTitle": "Software Engineer",
  "url": "https://www.aibitdev.com/",
  "sameAs": [
    "https://www.linkedin.com/in/aimen-abderrahmane-adimi/",
    "https://www.aibitdev.com/",
    "https://www.clinyxa.com/"
  ],
  "image": "/assets/images/og-aibitdev.webp",
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "DZ"
  }
}
</script>`;

index = index.replace(
  /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
  schema,
);

// Remove GTM leftover
index = index.replace(
  /<!-- Google Tag Manager -->[\s\S]*?<!-- End Google Tag Manager -->/,
  "",
);

fs.writeFileSync(indexPath, index);
console.log("index schema + socials fixed");
console.log("FB left", html.includes("facebook.com/era"));
console.log("IG left", html.includes("instagram.com/era"));
console.log("LinkedIn btn", html.includes('aria-label="LinkedIn"'));
