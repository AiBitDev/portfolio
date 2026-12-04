import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const pagePath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/mirror/page-body.html",
);

let html = fs.readFileSync(pagePath, "utf8");

const timelineSection = `
<section data-bg="light" class="section z-2 theme_on-brand" id="journey">
  <div class="container">
    <div class="adimi-timeline" data-adimi-timeline>
      <div class="adimi-timeline__rail" aria-hidden="true">
        <div class="adimi-timeline__rail-track"></div>
        <div class="adimi-timeline__rail-progress" data-timeline-progress></div>
      </div>

      <article class="adimi-timeline__item is-flagship" data-timeline-item data-scroll-reveal="ctn">
        <div class="adimi-timeline__meta"><span class="l1">2026</span><span class="l1">01</span></div>
        <div class="adimi-timeline__card">
          <p class="l1 adimi-timeline__kicker">Independent practice</p>
          <h3 class="h2">AIBITDEV</h3>
          <p class="p1">The idea took shape in 2025 — the same year I registered as an Algerian auto-entrepreneur. Early 2026, AIBITDEV became an INAPI-registered brand for my independent software engineering practice. Still an auto-entrepreneur; the brand is how I present the work.</p>
          <div class="adimi-timeline__media"><img src="/assets/images/timeline/aibitdev.webp" alt="AIBITDEV brand and product surfaces" class="img" loading="lazy" /></div>
        </div>
      </article>

      <article class="adimi-timeline__item is-flagship" data-timeline-item data-scroll-reveal="ctn">
        <div class="adimi-timeline__meta"><span class="l1">2026</span><span class="l1">02</span></div>
        <div class="adimi-timeline__card">
          <p class="l1 adimi-timeline__kicker">Healthcare SaaS</p>
          <h3 class="h2">Clinyxa</h3>
          <p class="p1">A medical services and appointments platform for Algeria — patient Flutter app, doctor web platform, nursing home-consultation platform, medical records, reminders, blood-donation features, document sharing, and safety-related capabilities. Delivered in roughly four months. Preparing for launch while paperwork is completed.</p>
          <div class="adimi-timeline__media"><img src="/assets/images/timeline/clinyxa.webp" alt="Clinyxa coming soon" class="img" loading="lazy" /></div>
        </div>
      </article>

      <article class="adimi-timeline__item" data-timeline-item data-scroll-reveal="ctn">
        <div class="adimi-timeline__meta"><span class="l1">2025</span><span class="l1">03</span></div>
        <div class="adimi-timeline__card">
          <p class="l1 adimi-timeline__kicker">Professional structure</p>
          <h3 class="h2">Auto-entrepreneur</h3>
          <p class="p1">Registered as an Algerian auto-entrepreneur and treated independent software engineering more seriously — cross-platform Flutter, web, backend, and product delivery with a clearer professional frame. This is also when the AIBITDEV idea began.</p>
          <div class="adimi-timeline__media"><img src="/assets/images/timeline/auto-entrepreneur.webp" alt="Independent professional workspace" class="img" loading="lazy" /></div>
        </div>
      </article>

      <article class="adimi-timeline__item is-wide" data-timeline-item data-scroll-reveal="ctn">
        <div class="adimi-timeline__meta"><span class="l1">2023–2025</span><span class="l1">04</span></div>
        <div class="adimi-timeline__card">
          <p class="l1 adimi-timeline__kicker">Expansion years</p>
          <h3 class="h2">Broadening the toolbox</h3>
          <p class="p1">Web, React, Flutter, HTML/CSS/JS projects, freeCodeCamp certificates, a first personal portfolio, and client websites — including Electro Team. Breadth over a dump of every experiment.</p>
          <div class="adimi-timeline__gallery">
            <figure>
              <img src="/assets/images/timeline/sbn-store.webp" alt="SBN Store e-commerce platform" class="img" loading="lazy" />
              <figcaption class="l1">SBN Store — car spare parts e-commerce; up to ~4,000 products, ~2,000 updates from a single Excel invoice.</figcaption>
            </figure>
            <figure>
              <img src="/assets/images/timeline/web-expansion.webp" alt="Web and product work" class="img" loading="lazy" />
              <figcaption class="l1">Web / React product work and client sites (incl. Electro Team).</figcaption>
            </figure>
            <figure>
              <img src="/assets/images/timeline/flutter-apps.webp" alt="Mobile application work" class="img" loading="lazy" />
              <figcaption class="l1">Flutter and mobile experiments alongside web delivery.</figcaption>
            </figure>
          </div>
        </div>
      </article>

      <article class="adimi-timeline__item is-flagship" data-timeline-item data-scroll-reveal="ctn">
        <div class="adimi-timeline__meta"><span class="l1">2023</span><span class="l1">05</span></div>
        <div class="adimi-timeline__card">
          <p class="l1 adimi-timeline__kicker">Food-delivery SaaS</p>
          <h3 class="h2">SWIMA</h3>
          <p class="p1">Food-delivery SaaS for a local Algerian client — mobile app, web app, OpenStreetMap, Cloudflare Workers, serverless APIs. Engineering delivery completed; the client was ultimately unable to market it successfully.</p>
          <div class="adimi-timeline__media"><img src="/assets/images/timeline/swima.webp" alt="SWIMA food delivery application" class="img" loading="lazy" /></div>
        </div>
      </article>

      <article class="adimi-timeline__item is-flagship" data-timeline-item data-scroll-reveal="ctn">
        <div class="adimi-timeline__meta"><span class="l1">2022–2023</span><span class="l1">06</span></div>
        <div class="adimi-timeline__card">
          <p class="l1 adimi-timeline__kicker">Professional Android</p>
          <h3 class="h2">KOMSAKOM</h3>
          <p class="p1">SaaS marketplace in KKTC (Sahibinden-class ambition). Joined as junior Android developer (Kotlin), took greater ownership after the senior developer’s departure, was promoted, and worked internationally under a company-arranged work permit. Project later discontinued due to poor management.</p>
          <div class="adimi-timeline__media"><img src="/assets/images/timeline/komsakom.webp" alt="KOMSAKOM marketplace application" class="img" loading="lazy" /></div>
        </div>
      </article>

      <article class="adimi-timeline__item" data-timeline-item data-scroll-reveal="ctn">
        <div class="adimi-timeline__meta"><span class="l1">2022</span><span class="l1">07</span></div>
        <div class="adimi-timeline__card">
          <p class="l1 adimi-timeline__kicker">Graduation</p>
          <h3 class="h2">Mechatronics Engineering</h3>
          <p class="p1">Graduated in Mechatronics Engineering. Final-year project: design of an industrial liquid mixing machine with a boiled-water self-cleaning system — including selecting machines and components, and programming the system (that part done alone). The degree sits alongside years of independent software work already underway.</p>
          <div class="adimi-timeline__media"><img src="/assets/images/timeline/mechatronics-fyp.webp" alt="Industrial engineering context" class="img" loading="lazy" /></div>
        </div>
      </article>

      <article class="adimi-timeline__item" data-timeline-item data-scroll-reveal="ctn">
        <div class="adimi-timeline__meta"><span class="l1">~2021–2022</span><span class="l1">08</span></div>
        <div class="adimi-timeline__card">
          <p class="l1 adimi-timeline__kicker">Larger contracts</p>
          <h3 class="h2">Beyond freelance platforms</h3>
          <p class="p1">External contracts beyond Fiverr — including online and crypto-related game work. Miner Land: an online miner simulator where earned coins could buy items through a company coin system. Eventually stepped away from an engagement when the project direction no longer aligned with personal values.</p>
          <div class="adimi-timeline__media"><img src="/assets/images/timeline/miner-land.webp" alt="Miner Land game" class="img" loading="lazy" /></div>
        </div>
      </article>

      <article class="adimi-timeline__item is-flagship" data-timeline-item data-scroll-reveal="ctn">
        <div class="adimi-timeline__meta"><span class="l1">~2020–2021</span><span class="l1">09</span></div>
        <div class="adimi-timeline__card">
          <p class="l1 adimi-timeline__kicker">Freelance at scale</p>
          <h3 class="h2">Godot delivery on Fiverr</h3>
          <p class="p1">Serious Fiverr work: roughly 40 games delivered, 35 reviews, and returning clients. At that time, second-best seller in the Godot niche worldwide. A milestone in consistency and trust — part of the path into software engineering, not the destination.</p>
          <div class="adimi-timeline__media"><img src="/assets/images/timeline/fiverr-godot.webp" alt="Fiverr Godot seller milestone" class="img" loading="lazy" /></div>
        </div>
      </article>

      <article class="adimi-timeline__item" data-timeline-item data-scroll-reveal="ctn">
        <div class="adimi-timeline__meta"><span class="l1">2020</span><span class="l1">10</span></div>
        <div class="adimi-timeline__card">
          <p class="l1 adimi-timeline__kicker">First paid work</p>
          <h3 class="h2">Commissioned creative work</h3>
          <p class="p1">Hobby creative work began attracting commissions and client relationships — including an engagement with an NFT project founder that did not have funding to continue. The important shift: learning to work with clients.</p>
          <div class="adimi-timeline__media"><img src="/assets/images/timeline/commissioned-creative.webp" alt="Creative workstation" class="img" loading="lazy" /></div>
        </div>
      </article>

      <article class="adimi-timeline__item" data-timeline-item data-scroll-reveal="ctn">
        <div class="adimi-timeline__meta"><span class="l1">2018</span><span class="l1">11</span></div>
        <div class="adimi-timeline__card">
          <p class="l1 adimi-timeline__kicker">The spark</p>
          <h3 class="h2">University &amp; independent learning</h3>
          <p class="p1">While studying Mechatronics Engineering, began learning software and Godot independently — itch.io contests and challenges as a testing ground. Not a side hobby forever: the beginning of actively pursuing the field.</p>
          <div class="adimi-timeline__media"><img src="/assets/images/timeline/godot-learning.webp" alt="Learning to code" class="img" loading="lazy" /></div>
        </div>
      </article>
    </div>
  </div>
</section>`;

// Replace benefits slider section (keep arch intro intact)
const startMarker = '<section data-bg="light" data-snap="" class="section z-2 theme_on-brand">';
const endMarker = '<div data-modal-cta="book-a-call" class="modal">';
const start = html.indexOf(startMarker);
const end = html.indexOf(endMarker);
if (start === -1 || end === -1 || end <= start) {
  console.error("Could not locate benefits section boundaries", { start, end });
  process.exit(1);
}
html = html.slice(0, start) + timelineSection + "\n" + html.slice(end);

// Update arch intro labels/copy for timeline framing
html = html.replaceAll(
  "The path that shaped my engineering",
  "The journey that shaped my engineering",
);
html = html.replace(
  "An engineering journey — from learning to shipping products",
  "Newest work at the top — back to where the engineering path began",
);

// Timeline CSS inside brand block
const timelineCss = `
/* Career timeline under the arch */
.adimi-timeline {
  position: relative;
  max-width: 72rem;
  margin: 0 auto;
  padding: 4rem 0 8rem;
}
.adimi-timeline__rail {
  position: absolute;
  left: 1.1rem;
  top: 4rem;
  bottom: 8rem;
  width: 1px;
}
@media (min-width: 992px) {
  .adimi-timeline__rail { left: 7.25rem; }
}
.adimi-timeline__rail-track {
  position: absolute;
  inset: 0;
  background: color-mix(in srgb, currentColor 18%, transparent);
}
.adimi-timeline__rail-progress {
  position: absolute;
  inset: 0 auto 0 0;
  width: 100%;
  background: currentColor;
  transform-origin: top center;
  transform: scaleY(0);
}
.adimi-timeline__item {
  position: relative;
  display: grid;
  gap: 1.25rem;
  padding: 0 0 4.5rem 2.75rem;
}
@media (min-width: 992px) {
  .adimi-timeline__item {
    grid-template-columns: 6.5rem minmax(0, 1fr);
    gap: 2rem;
    padding-left: 0;
  }
}
.adimi-timeline__item::before {
  content: "";
  position: absolute;
  left: 0.85rem;
  top: 0.55rem;
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 999px;
  background: currentColor;
  box-shadow: 0 0 0 0.35rem color-mix(in srgb, currentColor 12%, transparent);
}
@media (min-width: 992px) {
  .adimi-timeline__item::before { left: 7rem; }
}
.adimi-timeline__meta {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-top: 0.2rem;
}
.adimi-timeline__meta .l1:last-child {
  opacity: 0.45;
  letter-spacing: 0.18em;
}
.adimi-timeline__kicker {
  margin: 0 0 0.65rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  opacity: 0.55;
}
.adimi-timeline__card .h2 {
  margin: 0 0 0.9rem;
}
.adimi-timeline__card .p1 {
  margin: 0 0 1.4rem;
  max-width: 42rem;
}
.adimi-timeline__media,
.adimi-timeline__gallery figure {
  overflow: hidden;
  border-radius: 1rem;
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.adimi-timeline__media .img,
.adimi-timeline__gallery .img {
  width: 100%;
  height: auto;
  display: block;
  object-fit: cover;
}
.adimi-timeline__gallery {
  display: grid;
  gap: 1rem;
}
@media (min-width: 900px) {
  .adimi-timeline__gallery {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.adimi-timeline__gallery figcaption {
  margin: 0.65rem 0 0;
  opacity: 0.65;
  line-height: 1.45;
}
.adimi-timeline__item.is-flagship .adimi-timeline__card {
  padding: 1.25rem 1.35rem 1.5rem;
  border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
  border-radius: 1.25rem;
  background: color-mix(in srgb, #fff 55%, transparent);
}
`;

if (html.includes("/* Career timeline under the arch */")) {
  html = html.replace(
    /\/\* Career timeline under the arch \*\/[\s\S]*?(?=<\/style>)/,
    timelineCss.trim() + "\n",
  );
} else if (html.includes('id="adimi-brand-css"')) {
  html = html.replace(
    /(<style id="adimi-brand-css">[\s\S]*?)(<\/style>)/,
    `$1\n${timelineCss}\n$2`,
  );
} else {
  throw new Error("adimi-brand-css block missing");
}

fs.writeFileSync(pagePath, html);
console.log("timeline injected", html.includes("data-adimi-timeline"));
