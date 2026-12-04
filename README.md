# Adimi Aimen — Personal Portfolio

Built directly on the **ERA Residence `mirror-hero-reasons-react` shell**: same fonts (Maison Neue / Typekit), same Webflow CSS, same Slater/GSAP/Lenis animations (preloader arch, hero day/night tabs, scrubbed hero→arc transition, reasons slider).

Content and hero images are adapted for Adimi Aimen Abderrahmane. Design system and motion stay with the mirror.

## Run

```bash
cd portfolio/adimi-aimen
npm install
npm run dev
```

Open http://localhost:3040

## What was changed vs the mirror

- Hero day/night images → desk workspace WebPs
- Preloader / hero / arch / slide copy → personal portfolio wording
- Project slides → Clinyxa, SWIMA, KOMSAKOM
- Real-estate map pins / floating tips hidden

## Do not

- Replace fonts, rewrite Slater, or invent a new visual system
- Re-run content script blindly after manual HTML edits without checking diffs

Content patch script (idempotent-ish, careful): `node scripts/apply-adimi-content.mjs`

Reliability pass (ERA strip / i18n / a11y HTML fixes): `node scripts/fix-reliability-pass.mjs`

## Architecture notes

- React mounts `page-body.html` once (fetched as a separate Vite asset), then boots Slater/GSAP. Do not reconcile that subtree.
- Language switch binds **all** `[data-adimi-lang-switch]` nodes; FR/AR apply after preloader so SplitText is not raced on first paint.
- Shell stays LTR even for Arabic (full RTL would break Slater layout); Arabic copy uses `unicode-bidi: plaintext`.
- Lottie is not loaded (only powered removed ERA `.credits`).
