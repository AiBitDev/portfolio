import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pagePath = path.join(__dirname, "../src/mirror/page-body.html");
const indexPath = path.join(__dirname, "../index.html");

let html = fs.readFileSync(pagePath, "utf8");

const pairs = [
  [
    "/assets/images/6a25da81dce540a251389928_era-residence_gated-community_day.webp",
    "/assets/images/hero-desk-day.webp",
  ],
  [
    "/assets/images/6a25da802c253b9e5e3d44f5_era-residence_gated-community_night.webp",
    "/assets/images/hero-desk-night.webp",
  ],
  [">Costa</div>", ">Game Dev</div>"],
  [">Era<br/>Residence</div>", ">Adimi<br/>Aimen</div>"],
  [">Estepona</div>", ">Engineer</div>"],
  [">del Sol</div>", ">Products</div>"],
  [
    "Era Residence<br/>A place to return to.",
    "Adimi Aimen<br/>From games to products.",
  ],
  ["Era <br/>Residence", "Adimi <br/>Aimen"],
  [">Estepona</h2>", ">Abderrahmane</h2>"],
  ["A place ", "From games "],
  ["to return to", "to products"],
  ["View available apartments", "Explore the journey"],
  ["Select <br/>an Apartment", "Selected <br/>Projects"],
  ["Select  an Apartment", "Selected Projects"],
  ["Book a call", "Get in touch"],
  [
    "A place to live — to return year after year",
    "A showcase of real products — from games to platforms",
  ],
  ["Three reasons to choose Era", "Selected projects that shaped me"],
  ["Real-Life Location", "Clinyxa"],
  [
    "Nestled between pristine beaches, world-class golf courses and exclusive wellness clubs, Era Residence offers a rare balance of seclusion and seamless access to the finest Mediterranean lifestyle.",
    "A medical services and appointments platform for Algeria — patient mobile app, doctor web app, and nursing platform — with medical records, reminders, and more.",
  ],
  ["Built to stay", "SWIMA"],
  [
    "Drawing on the spirit of Marbella&#x27;s golden age, the design blends modern architecture with natural materials, lush landscaping and thoughtfully crafted spaces.",
    "A food-delivery SaaS for a local Algerian client — mobile app, web app, OpenStreetMap integration, Cloudflare Workers, and a serverless architecture.",
  ],
  ["Boutique concept", "KOMSAKOM"],
  [
    "A boutique gated community of 25 residences on Costa del Sol, designed around privacy, wellbeing and timeless Mediterranean living.",
    "A SaaS marketplace in KKTC — joined as a junior Android developer, took greater responsibility, and grew into professional software engineering.",
  ],
  [
    "Designed as a community, not a complex",
    "Evidence of the engineering journey",
  ],
];

for (const [from, to] of pairs) {
  const count = html.split(from).length - 1;
  html = html.split(from).join(to);
  console.log(`${count} × ${from.slice(0, 72)}`);
}

if (!html.includes("adimi-hide-pins")) {
  html = html.replace(
    '<div data-barba="wrapper" class="transition-wrapper">',
    '<div data-barba="wrapper" class="transition-wrapper"><style id="adimi-hide-pins">.pins-cms,.floating-tip{display:none!important;}</style>',
  );
}

fs.writeFileSync(pagePath, html);
console.log("page-body updated");

let index = fs.readFileSync(indexPath, "utf8");
index = index
  .replaceAll(
    "ERA Residence — Contemporary Mediterranean Residences in Estepona",
    "Adimi Aimen Abderrahmane — Software Engineer",
  )
  .replaceAll(
    "Boutique residences on the New Golden Mile combining contemporary architecture, natural materials and resort-style living near Marbella and Estepona.",
    "Personal software engineering portfolio — from Godot games to full-stack products.",
  )
  .replace(
    'data-wf-domain="www.era-residence.com"',
    'data-wf-domain="adimi-aimen.local"',
  );

fs.writeFileSync(indexPath, index);
console.log("index.html updated");
