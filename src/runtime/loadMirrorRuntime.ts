import { messages, type AdimiLang } from "../i18n/messages";

const LENIS_CSS = "/assets/vendor/lenis/lenis.css";
const SLATER_MODULE = "/assets/vendor/slater/20164.f515250f.js";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function loadStylesheet(href: string) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const el = document.createElement("script");
    el.src = src;
    el.async = false;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(el);
  });
}

function loadSlaterModule() {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${SLATER_MODULE}"]`)) {
      resolve();
      return;
    }
    const el = document.createElement("script");
    el.type = "module";
    el.src = SLATER_MODULE;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Failed to load ${SLATER_MODULE}`));
    document.body.appendChild(el);
  });
}

/** Preloader finished: master gone and [data-preloader] hidden or absent. */
/** Slater booted (master shell gone) — does NOT wait for preloader dismiss. */
function waitForSlaterBoot(timeoutMs = 8000) {
  return new Promise<void>((resolve) => {
    const ready = () =>
      Boolean(window.gsap) && !document.querySelector("[data-master-preloader]");
    if (ready()) {
      resolve();
      return;
    }
    const id = window.setInterval(() => {
      if (ready()) {
        window.clearInterval(id);
        resolve();
      }
    }, 50);
    window.setTimeout(() => {
      window.clearInterval(id);
      resolve();
    }, timeoutMs);
  });
}

function waitFrames(count = 2) {
  return new Promise<void>((resolve) => {
    const step = (left: number) => {
      if (left <= 0) {
        resolve();
        return;
      }
      window.requestAnimationFrame(() => step(left - 1));
    };
    step(count);
  });
}

/** Attach src/srcset from data-* only when that hero variant is needed. */
function hydrateHeroImage(
  img: HTMLImageElement,
  opts?: { highPriority?: boolean },
) {
  if (img.dataset.hydrated === "1" && img.getAttribute("src")) {
    return Promise.resolve();
  }
  const srcset = img.dataset.srcset;
  const src = img.dataset.src;
  if (srcset) img.srcset = srcset;
  if (src) img.src = src;
  if (!img.getAttribute("sizes")) img.sizes = "100vw";
  if (opts?.highPriority) {
    img.loading = "eager";
    img.setAttribute("fetchpriority", "high");
  } else {
    img.loading = "lazy";
    img.removeAttribute("fetchpriority");
  }
  img.dataset.hydrated = "1";
  return new Promise<void>((resolve) => {
    if (img.complete && img.naturalWidth > 0) {
      resolve();
      return;
    }
    const done = () => resolve();
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
    void img.decode?.().then(done).catch(done);
  });
}

async function decodeActiveHeroImage() {
  const theme =
    document.documentElement.dataset.adimiTheme === "light" ? "light" : "dark";
  const tab = theme === "light" ? "day" : "night";
  const img = document.querySelector<HTMLImageElement>(
    `#hero [data-tab-content="${tab}"] img.hero-img, #hero [data-tab-content="${tab}"] img.img`,
  );
  if (!img) return;
  await hydrateHeroImage(img, { highPriority: true });
}

let started = false;

type GsapTimelineLike = {
  set: (
    target: Element | NodeListOf<Element> | Element[] | null | undefined,
    vars: Record<string, unknown>,
  ) => GsapTimelineLike;
  fromTo: (
    target: Element | NodeListOf<Element> | Element[],
    fromVars: Record<string, unknown>,
    toVars: Record<string, unknown>,
    position?: string | number,
  ) => GsapTimelineLike;
  to: (
    target: Element | NodeListOf<Element> | Element[],
    vars: Record<string, unknown>,
    position?: string | number,
  ) => GsapTimelineLike;
};

declare global {
  interface Window {
    gsap?: {
      registerPlugin: (...args: unknown[]) => void;
      utils: { toArray: (selector: string) => Element[] };
      from: (
        target: Element | NodeListOf<Element> | Element[],
        vars: Record<string, unknown>,
      ) => void;
      fromTo: (
        target: Element | NodeListOf<Element> | Element[],
        fromVars: Record<string, unknown>,
        toVars: Record<string, unknown>,
      ) => void;
      timeline: (vars?: Record<string, unknown>) => GsapTimelineLike;
      killTweensOf: (target: Element | NodeListOf<Element> | Element[]) => void;
      set: (
        target: Element | NodeListOf<Element> | Element[],
        vars: Record<string, unknown>,
      ) => void;
      to: (
        target: Element | NodeListOf<Element> | Element[],
        vars: Record<string, unknown>,
      ) => unknown;
      ticker: {
        add: (fn: (time: number, deltaTime: number) => void) => void;
      };
    };
    ScrollTrigger?: {
      create: (vars: Record<string, unknown>) => { kill: () => void };
      refresh: () => void;
      getAll: () => Array<{
        trigger: Element | null;
        animation?: { getChildren?: (...args: unknown[]) => unknown[]; kill?: () => void };
        vars?: Record<string, unknown>;
        kill: () => void;
      }>;
    };
    __adimiLogoSpin?: boolean;
    __adimiScrollBar?: boolean;
    __adimiThemeReady?: boolean;
    lottie?: {
      loadAnimation: (opts?: unknown) => { goToAndStop: (...args: unknown[]) => void };
    };
  }
}

/**
 * Mobile: fade the corner logo out while the hero zooms and the arch rises.
 * Fully gone by the time the arch crown reaches the logo band; burger stays.
 */
function initMobileHeaderLogoExit() {
  if (prefersReducedMotion()) return;

  const tryInit = () => {
    if (!window.matchMedia("(max-width: 991px)").matches) return true;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const logo = document.querySelector<HTMLElement>(".header-logo");
    const arch = document.querySelector<HTMLElement>(".section.arch");
    if (!gsap || !ScrollTrigger || !logo || !arch) return false;
    if (logo.dataset.adimiFadeReady === "1") return true;
    logo.dataset.adimiFadeReady = "1";

    gsap.registerPlugin(ScrollTrigger);
    gsap.set(logo, {
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
      transformOrigin: "center center",
    });

    gsap.fromTo(
      logo,
      { opacity: 1, scale: 1, filter: "blur(0px)", y: 0 },
      {
        opacity: 0,
        scale: 0.78,
        filter: "blur(8px)",
        y: -10,
        ease: "none",
        scrollTrigger: {
          trigger: arch,
          // Arch enters while hero is still zooming
          start: "top 92%",
          // Arch crown reaches the fixed logo band → logo fully gone
          end: "top 10%",
          scrub: 0.55,
          onUpdate: (self: { progress: number }) => {
            const gone = self.progress >= 0.92;
            logo.classList.toggle("is-arch-hidden", gone);
            logo.setAttribute("aria-hidden", gone ? "true" : "false");
            logo.tabIndex = gone ? -1 : 0;
          },
        },
      },
    );

    return true;
  };

  if (tryInit()) return;
  let attempts = 0;
  const id = window.setInterval(() => {
    if (tryInit() || ++attempts > 48) window.clearInterval(id);
  }, 250);
}

/**
 * Same spin logic as Slater: GSAP ticker on the single .header-logo_bg ring.
 * No-op if already spinning.
 */
function initHeaderLogoSpinGuard() {
  if (prefersReducedMotion()) return;

  const attachSpin = (
    ring: HTMLElement,
    gsap: NonNullable<Window["gsap"]>,
  ) => {
    if (window.__adimiLogoSpin || ring.dataset.adimiSpin === "1") return;
    window.__adimiLogoSpin = true;
    ring.dataset.adimiSpin = "1";
    const speed = 30;
    let angle = 0;
    gsap.ticker.add((_t, delta) => {
      const dt = Math.min(delta, 100);
      angle += speed * (dt / 1000);
      gsap.set(ring, { rotation: angle, transformOrigin: "center center" });
    });
  };

  const probe = () => {
    const gsap = window.gsap;
    const root = document.querySelector(".header-logo");
    if (!gsap || !root) return false;

    // Prefer the first ring only — extras (legacy desk/mob twins) stay unused.
    const ring = root.querySelector<HTMLElement>(".header-logo_bg");
    if (!ring) return false;
    if (window.__adimiLogoSpin || ring.dataset.adimiSpin === "1") return true;

    const before = getComputedStyle(ring).transform;
    window.setTimeout(() => {
      if (window.__adimiLogoSpin || ring.dataset.adimiSpin === "1") return;
      const after = getComputedStyle(ring).transform;
      if (before !== after && after !== "none") {
        window.__adimiLogoSpin = true;
        ring.dataset.adimiSpin = "1";
        return;
      }
      attachSpin(ring, gsap);
    }, 500);
    return true;
  };

  let attempts = 0;
  const id = window.setInterval(() => {
    if (probe() || ++attempts > 48) window.clearInterval(id);
  }, 250);
}

/**
 * Slater only wires [data-s-bar] inside min-width 992 matchMedia — mobile never updates.
 */
function initScrollBarMobile() {
  const tryInit = () => {
    if (!window.matchMedia("(max-width: 991px)").matches) return true;
    if (window.__adimiScrollBar) return true;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const bar = document.querySelector<HTMLElement>("[data-s-bar]");
    if (!gsap || !ScrollTrigger || !bar) return false;

    gsap.registerPlugin(ScrollTrigger);
    window.__adimiScrollBar = true;
    const label = bar.querySelector("[data-s-bar-label]");

    ScrollTrigger.create({
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self: { progress: number }) => {
        const p = self.progress;
        bar.style.setProperty("--progress", `${p * 100}%`);
        if (label) {
          label.textContent = String(Math.round(p * 100)).padStart(2, "0");
        }
      },
    });
    return true;
  };

  if (tryInit()) return;
  let attempts = 0;
  const id = window.setInterval(() => {
    if (tryInit() || ++attempts > 48) window.clearInterval(id);
  }, 250);
}

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * WebKit (all iOS browsers + desktop Safari) cannot shape Arabic on SVG
 * textPath — glyphs render isolated/reversed. Regular <text> is fine.
 */
function webkitBreaksArabicTextPath() {
  const ua = navigator.userAgent || "";
  if (/iP(hone|ad|od)/i.test(ua)) return true;
  if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) {
    return true;
  }
  const isSafari =
    /Safari/i.test(ua) && !/Chrome|Chromium|Edg|Android|CriOS|FxiOS/i.test(ua);
  return isSafari;
}

function clearArabicArchWords() {
  document.querySelectorAll("[data-adimi-ar-arc]").forEach((el) => el.remove());
}

function measureArchWordWidth(
  svg: SVGSVGElement,
  word: string,
  fontSize: string,
  fontWeight: string,
  fontFamily: string,
) {
  const probe = document.createElementNS(SVG_NS, "text");
  probe.textContent = word;
  probe.setAttribute("font-size", fontSize);
  probe.setAttribute("font-weight", fontWeight);
  probe.style.fontFamily = fontFamily;
  probe.setAttribute("visibility", "hidden");
  probe.setAttribute("direction", "rtl");
  svg.appendChild(probe);
  const width = probe.getBBox().width;
  probe.remove();
  return width;
}

/**
 * Lay whole Arabic words (joined) along the circle as regular SVG <text>
 * nodes — same arch as textPath, without WebKit's textPath shaping bug.
 */
function layoutArabicArchCircle(text: string) {
  clearArabicArchWords();
  const mobile = window.matchMedia("(max-width: 991px)").matches;
  const targets: Array<{ svgSel: string; pathSel: string }> = mobile
    ? [{ svgSel: ".benefits-intro-s_title_svg.b-mob svg", pathSel: "#circle-mob" }]
    : [
        {
          svgSel: ".benefits-intro-s_title_svg.b-desk svg",
          pathSel: "#circle-desk",
        },
      ];

  let laid = false;
  for (const { svgSel, pathSel } of targets) {
    const svg = document.querySelector<SVGSVGElement>(svgSel);
    const path = svg?.querySelector<SVGPathElement>(pathSel);
    if (!svg || !path) continue;

    const sample = svg.querySelector<SVGTextElement>("[data-circle-text]");
    const cs = sample ? getComputedStyle(sample) : null;
    const fontSize = cs?.fontSize || (mobile ? "20px" : "72px");
    const fontWeight = cs?.fontWeight || "700";
    const fontFamily = cs?.fontFamily || "inherit";

    const words = text.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;

    const gap = mobile ? 8 : 24;
    const widths = words.map((w) =>
      measureArchWordWidth(svg, w, fontSize, fontWeight, fontFamily),
    );
    const totalW =
      widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(0, words.length - 1);

    const pathLen = path.getTotalLength();
    // Match English textPath startOffset="25%" (top of circle, middle anchor).
    const center = pathLen * 0.25;
    // Path runs LTR across the crown; place words right→left for RTL reading.
    const visualWords = [...words].reverse();
    const visualWidths = [...widths].reverse();

    let cursor = center - totalW / 2;
    const g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("data-adimi-ar-arc", "");
    g.setAttribute("fill", "currentColor");
    g.setAttribute("aria-label", text);
    g.setAttribute("role", "img");
    g.style.fontFamily = fontFamily;

    visualWords.forEach((word, i) => {
      const w = visualWidths[i] ?? 0;
      const mid = cursor + w / 2;
      const clamped = Math.max(0, Math.min(pathLen, mid));
      const p0 = path.getPointAtLength(clamped);
      const p1 = path.getPointAtLength(Math.min(pathLen, clamped + 1));
      const angle = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI;

      const el = document.createElementNS(SVG_NS, "text");
      el.setAttribute(
        "transform",
        `translate(${p0.x},${p0.y}) rotate(${angle})`,
      );
      el.setAttribute("text-anchor", "middle");
      el.setAttribute("dominant-baseline", "central");
      el.setAttribute("direction", "rtl");
      el.setAttribute("unicode-bidi", "isolate");
      el.setAttribute("font-size", fontSize);
      el.setAttribute("font-weight", fontWeight);
      el.textContent = word;
      g.appendChild(el);
      cursor += w + gap;
    });

    svg.appendChild(g);
    laid = true;
  }
  return laid;
}

let archArcResizeBound = false;

function applyArabicArchCircleLayout() {
  const htmlTitle = document.querySelector<HTMLElement>(".adimi-arch-circle-html");
  const copy = messages.ar["arch.circle"] || "";
  const ok = layoutArabicArchCircle(copy);
  document.documentElement.dataset.adimiArchCircle = ok ? "arc" : "html";
  if (htmlTitle) {
    htmlTitle.setAttribute("aria-hidden", ok ? "true" : "false");
    if (!ok) htmlTitle.textContent = copy;
  }
}

function syncArchCirclePresentation(lang: AdimiLang) {
  const needsArc = lang === "ar" && webkitBreaksArabicTextPath();
  const htmlTitle = document.querySelector<HTMLElement>(".adimi-arch-circle-html");

  if (needsArc) {
    applyArabicArchCircleLayout();
    // Re-measure after webfonts settle so arc spacing matches the crown.
    const fonts = document.fonts;
    if (fonts?.ready) {
      fonts.ready.then(() => {
        if (document.documentElement.dataset.adimiLang === "ar") {
          applyArabicArchCircleLayout();
        }
      }).catch(() => undefined);
    }
  } else {
    clearArabicArchWords();
    document.documentElement.dataset.adimiArchCircle = "svg";
    if (htmlTitle) htmlTitle.setAttribute("aria-hidden", "true");
  }

  if (lang === "ar") {
    const gsap = window.gsap;
    const texts = document.querySelectorAll("[data-circle-text]");
    if (gsap && texts.length) {
      gsap.killTweensOf(Array.from(texts));
      gsap.set(Array.from(texts), { wordSpacing: "0px", letterSpacing: "0px" });
    }
  }

  if (!archArcResizeBound) {
    archArcResizeBound = true;
    let raf = 0;
    window.addEventListener("resize", () => {
      if (document.documentElement.dataset.adimiArchCircle !== "arc") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => applyArabicArchCircleLayout());
    });
  }
}

/**
 * Replace Slater's arch scrub (0→10rem wordSpacing — huge unreadable gaps)
 * with a subtle px scrub on all breakpoints.
 * Skip when Arabic — letter/word spacing breaks glyph joining.
 */
function initArchCircleTextMobileScrub() {
  if (prefersReducedMotion()) return;

  const tryInit = () => {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const biw = document.querySelector(".benefits-intro-w");
    if (!gsap || !ScrollTrigger || !biw) return false;

    const texts = biw.querySelectorAll("[data-circle-text]");
    if (!texts.length) return false;

    const slaterSts = ScrollTrigger.getAll().filter(
      (st) =>
        st.trigger === biw &&
        st.vars?.scrub === true &&
        st.vars?.start === "top bottom",
    );
    if (!slaterSts.length) return false;

    slaterSts.forEach((st) => st.kill());
    gsap.killTweensOf(Array.from(texts));

    const lang = document.documentElement.dataset.adimiLang;
    if (lang === "ar") {
      gsap.set(Array.from(texts), { wordSpacing: "0px", letterSpacing: "0px" });
      return true;
    }

    const mobile = window.matchMedia("(max-width: 991px)").matches;
    const endPx = mobile
      ? `${Math.round(Math.min(18, Math.max(6, window.innerWidth * 0.028)))}px`
      : `${Math.round(Math.min(24, Math.max(8, window.innerWidth * 0.012)))}px`;

    gsap
      .timeline({
        scrollTrigger: {
          trigger: biw,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      })
      .fromTo(
        Array.from(texts),
        { wordSpacing: "0px", letterSpacing: "0px" },
        {
          wordSpacing: endPx,
          letterSpacing: mobile ? "0px" : "-0.01em",
          ease: "none",
        },
      );

    return true;
  };

  if (tryInit()) return;
  let attempts = 0;
  const id = window.setInterval(() => {
    if (tryInit() || ++attempts > 48) window.clearInterval(id);
  }, 250);
}

function initArchBioReveal() {
  if (prefersReducedMotion()) return;

  const tryInit = () => {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const root = document.querySelector<HTMLElement>("[data-adimi-arch-bio]");
    if (!gsap || !ScrollTrigger || !root) return false;

    gsap.registerPlugin(ScrollTrigger);

    const rule = root.querySelector(".adimi-arch-bio__rule");
    const bits = root.querySelectorAll(
      ".adimi-arch-bio__eyebrow, .adimi-arch-bio__lead, .adimi-arch-bio__body p, .adimi-arch-bio__social",
    );

    const bitEls = Array.from(bits);
    gsap.set(bitEls, { opacity: 0, y: 28 });
    if (rule) gsap.set(rule, { scaleX: 0, opacity: 0.85 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: "top 78%",
        once: true,
      },
    });

    tl.to(bitEls, {
      opacity: 1,
      y: 0,
      duration: 0.75,
      stagger: 0.08,
      ease: "power3.out",
    });
    if (rule) {
      tl.to(rule, { scaleX: 1, duration: 0.55, ease: "power2.out" }, "-=0.55");
    }

    return true;
  };

  if (tryInit()) return;
  let attempts = 0;
  const id = window.setInterval(() => {
    if (tryInit() || ++attempts > 48) window.clearInterval(id);
  }, 250);
}

/**
 * Cinematic journey timeline — rail beacon + per-chapter film reveals.
 * Matches the preloader's staged, ease-driven energy (not a generic fade-up).
 */
function initAdimiTimeline() {
  if (prefersReducedMotion()) return;

  const tryInit = () => {
    const { gsap, ScrollTrigger } = window;
    const root = document.querySelector<HTMLElement>("[data-adimi-timeline]");
    if (!gsap || !ScrollTrigger || !root) return false;
    if (root.dataset.adimiTimelineReady === "1") return true;

    gsap.registerPlugin(ScrollTrigger);
    root.dataset.adimiTimelineReady = "1";
    root.classList.add("adimi-timeline--cinematic");

    const rail = root.querySelector<HTMLElement>(".adimi-timeline__rail");
    const progress = root.querySelector<HTMLElement>("[data-timeline-progress]");
    let head = root.querySelector<HTMLElement>("[data-timeline-head]");
    if (rail && !head) {
      head = document.createElement("div");
      head.className = "adimi-timeline__rail-head";
      head.setAttribute("data-timeline-head", "");
      head.setAttribute("aria-hidden", "true");
      rail.appendChild(head);
    }

    if (progress) {
      gsap.fromTo(
        progress,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top 55%",
            end: "bottom 45%",
            scrub: 0.55,
          },
        },
      );
    }

    if (head && progress) {
      gsap.set(head, { top: "0%", opacity: 0, scale: 0.4 });
      ScrollTrigger.create({
        trigger: root,
        start: "top 55%",
        end: "bottom 45%",
        scrub: 0.55,
        onUpdate: (self: { progress: number }) => {
          const p = self.progress;
          gsap.set(head, {
            top: `${p * 100}%`,
            opacity: p > 0.01 && p < 0.995 ? 1 : 0,
            scale: 0.75 + p * 0.35,
          });
        },
      });
    }

    const items = gsap.utils.toArray(
      "[data-timeline-item]",
    ) as HTMLElement[];

    items.forEach((item, index) => {
      const meta = item.querySelectorAll(".adimi-timeline__meta .l1");
      const kicker = item.querySelector(".adimi-timeline__kicker");
      const loc = item.querySelector(".adimi-timeline__loc");
      const title = item.querySelector(".adimi-timeline__card .h2");
      const body = item.querySelector(".adimi-timeline__card .p1");
      const mediaWraps = item.querySelectorAll<HTMLElement>(
        ".adimi-timeline__media, .adimi-timeline__gallery .adimi-timeline__shot",
      );
      const mediaImgs = item.querySelectorAll<HTMLElement>(
        ".adimi-timeline__media .img, .adimi-timeline__gallery .img",
      );
      const card = item.querySelector(".adimi-timeline__card");
      const odd = index % 2 === 1;

      const mobile = window.matchMedia("(max-width: 991px)").matches;

      gsap.set(item, { opacity: 1 });
      if (meta.length) {
        gsap.set(meta, {
          opacity: 0,
          y: 28,
          filter: mobile ? "none" : "blur(8px)",
        });
      }
      if (kicker)
        gsap.set(kicker, {
          opacity: 0,
          y: 16,
          clipPath: "inset(0 100% 0 0)",
        });
      if (loc) gsap.set(loc, { opacity: 0, y: 12 });
      if (title) {
        gsap.set(title, {
          opacity: 0,
          y: 40,
          rotateX: mobile ? 0 : 12,
        });
      }
      if (body) gsap.set(body, { opacity: 0, y: 24 });
      if (card && item.classList.contains("is-flagship")) {
        gsap.set(card, { "--tl-glow": 0 } as Record<string, unknown>);
      }
      // Mobile: avoid blur/filter (often stuck invisible) + simpler clip
      mediaWraps.forEach((wrap) => {
        gsap.set(wrap, {
          clipPath: mobile
            ? "inset(14% 8% 14% 8%)"
            : "inset(18% 12% 18% 12% round 1rem)",
        });
      });
      mediaImgs.forEach((img) => {
        // Rest at 1.2 so ±yPercent parallax never shows the frame edge
        gsap.set(img, { scale: 1.32 });
      });

      /*
       * Scrubbed per-chapter reveal — progress is locked to THIS item's
       * scroll window, so the next chapter can't finish while you're
       * still reading the previous one.
       */
      const enter = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: item,
          start: mobile ? "top 78%" : "top 70%",
          end: mobile ? "top 42%" : "top 32%",
          scrub: mobile ? 0.55 : 0.75,
          invalidateOnRefresh: true,
        },
      });

      enter.to(
        item,
        { "--tl-dot": 1, duration: 0.35 } as Record<string, unknown>,
        0,
      );

      if (meta.length) {
        enter.fromTo(
          Array.from(meta),
          {
            opacity: 0,
            y: 28,
            filter: mobile ? "none" : "blur(8px)",
          },
          {
            opacity: 1,
            y: 0,
            filter: "none",
            duration: 0.45,
            stagger: 0.06,
          },
          0,
        );
      }

      if (kicker) {
        enter.fromTo(
          kicker,
          { opacity: 0, y: 16, clipPath: "inset(0 100% 0 0)" },
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0 0% 0 0)",
            duration: 0.5,
          },
          0.08,
        );
      }
      if (loc) {
        enter.fromTo(
          loc,
          { opacity: 0, y: 12 },
          { opacity: 0.72, y: 0, duration: 0.4 },
          0.12,
        );
      }
      if (title) {
        enter.fromTo(
          title,
          {
            opacity: 0,
            y: 40,
            rotateX: mobile ? 0 : 12,
          },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.55,
          },
          0.12,
        );
      }

      // Image is the hero beat — after title, before description
      if (mediaWraps.length) {
        enter.fromTo(
          Array.from(mediaWraps),
          {
            clipPath: mobile
              ? "inset(14% 8% 14% 8%)"
              : "inset(18% 12% 18% 12% round 1rem)",
          },
          {
            clipPath: mobile
              ? "inset(0% 0% 0% 0%)"
              : "inset(0% 0% 0% 0% round 1rem)",
            duration: 0.7,
            stagger: 0.08,
          },
          0.28,
        );
      }
      if (mediaImgs.length) {
        enter.fromTo(
          Array.from(mediaImgs),
          { scale: 1.32 },
          { scale: 1.2, duration: 0.75, stagger: 0.08 },
          0.28,
        );

        gsap.fromTo(
          Array.from(mediaImgs),
          { yPercent: odd ? 5 : -4 },
          {
            yPercent: odd ? -5 : 4,
            ease: "none",
            scrollTrigger: {
              trigger: item,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }

      if (body) {
        enter.fromTo(
          body,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.45 },
          0.55,
        );
      }

      ScrollTrigger.create({
        trigger: item,
        start: mobile ? "top 55%" : "top 48%",
        end: "bottom 40%",
        onEnter: () => item.classList.add("is-active"),
        onEnterBack: () => item.classList.add("is-active"),
        onLeave: () => item.classList.remove("is-active"),
        onLeaveBack: () => item.classList.remove("is-active"),
      });
    });

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return true;
  };

  if (tryInit()) return;
  let attempts = 0;
  const id = window.setInterval(() => {
    if (tryInit() || ++attempts > 80) window.clearInterval(id);
  }, 250);
}

type AdimiTheme = "dark" | "light";

/** Site theme + hero day/night background (dark→night, light→day). */
function initAdimiThemeToggle() {
  let syncing = false;

  /** Direct day/night swap — does not depend on Slater click wiring. */
  const applyHeroTab = (
    wanted: "day" | "night",
    opts?: { instant?: boolean },
  ) => {
    const root = document.querySelector("[data-tabs-hero]");
    if (!root) return;

    const triggers = [
      ...root.querySelectorAll<HTMLElement>("[data-tab-trigger]"),
    ];
    const contents = [
      ...root.querySelectorAll<HTMLElement>("[data-tab-content]"),
    ];
    if (!contents.length) return;

    const activeContent = contents.find((el) =>
      el.classList.contains("is-active"),
    );
    const nextContent = contents.find(
      (el) => el.getAttribute("data-tab-content") === wanted,
    );
    if (!nextContent) return;

    const nextImg = nextContent.querySelector<HTMLImageElement>(
      "img.hero-img, img.img",
    );
    if (nextImg) void hydrateHeroImage(nextImg);

    triggers.forEach((t) =>
      t.classList.toggle(
        "is-active",
        t.getAttribute("data-tab-trigger") === wanted,
      ),
    );

    if (activeContent === nextContent) {
      contents.forEach((el) => {
        const on = el.getAttribute("data-tab-content") === wanted;
        el.classList.toggle("is-active", on);
        el.style.display = on ? "block" : "none";
      });
      return;
    }

    const gsap = window.gsap;
    const nextMedia = nextContent.querySelector<HTMLElement>('[data-tab="img"]');
    const prev = activeContent ?? contents.find((el) => el !== nextContent);
    const instant = opts?.instant || !gsap || !nextMedia;

    if (instant) {
      contents.forEach((el) => {
        const on = el.getAttribute("data-tab-content") === wanted;
        el.classList.toggle("is-active", on);
        el.style.display = on ? "block" : "none";
        el.style.position = "";
        el.style.zIndex = "";
        el.style.opacity = "";
      });
      if (nextMedia) {
        nextMedia.style.opacity = "1";
      }
    } else {
      const killTargets = prev
        ? [...contents, nextMedia, prev]
        : [...contents, nextMedia];
      gsap.killTweensOf(killTargets);
      const tl = gsap.timeline();
      tl.set(nextContent, { display: "block", position: "relative", zIndex: 1 });
      if (prev) {
        tl.set(prev, {
          display: "block",
          position: "absolute",
          zIndex: 0,
        });
      }
      tl.fromTo(
        nextMedia,
        { opacity: 0 },
        { opacity: 1, duration: 0.45, ease: "power2.inOut", overwrite: true },
      );
      if (prev) tl.set(prev, { display: "none" });
      contents.forEach((el) => {
        el.classList.toggle(
          "is-active",
          el.getAttribute("data-tab-content") === wanted,
        );
      });
    }

    const divider = root.querySelector(".hero-s_tabs_divider");
    if (divider) {
      divider.className = divider.className.replace(/\bis-\S+/g, "").trim();
      divider.classList.add(`is-${wanted}`);
    }
  };

  const syncHeroBackground = (
    theme: AdimiTheme,
    opts?: { instant?: boolean },
  ) => {
    const wanted = theme === "light" ? "day" : "night";
    syncing = true;
    applyHeroTab(wanted, opts);
    window.setTimeout(() => {
      syncing = false;
    }, 120);
  };

  const apply = (theme: AdimiTheme, opts?: { syncHero?: boolean }) => {
    document.documentElement.dataset.adimiTheme = theme;
    try {
      localStorage.setItem("adimi-theme", theme);
    } catch {
      /* ignore */
    }
    document.querySelectorAll("[data-adimi-theme-toggle]").forEach((btn) => {
      btn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
      );
    });
    syncPreloaderDecorStroke(theme);
    if (opts?.syncHero === false) return;
    if (!window.__adimiThemeReady) return;
    syncHeroBackground(theme);
  };

  let theme: AdimiTheme = "dark";
  try {
    const saved = localStorage.getItem("adimi-theme");
    if (saved === "light" || saved === "dark") theme = saved;
  } catch {
    /* ignore */
  }
  apply(theme, { syncHero: false });

  document.querySelectorAll("[data-adimi-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const current =
        document.documentElement.dataset.adimiTheme === "light"
          ? "light"
          : "dark";
      const next: AdimiTheme = current === "light" ? "dark" : "light";
      apply(next);
    });
  });

  document.querySelectorAll("[data-tab-trigger]").forEach((tab) => {
    tab.addEventListener("click", () => {
      if (syncing) return;
      const which = tab.getAttribute("data-tab-trigger");
      if (which === "day") apply("light", { syncHero: false });
      if (which === "night") apply("dark", { syncHero: false });
    });
  });

  return {
    /** Sync day/night behind the loading screen (instant — no fade). */
    syncBehindLoader: () => {
      window.__adimiThemeReady = true;
      const current: AdimiTheme =
        document.documentElement.dataset.adimiTheme === "light"
          ? "light"
          : "dark";
      syncHeroBackground(current, { instant: true });
    },
  };
}

function getContactModal() {
  return document.querySelector<HTMLElement>(
    '[data-modal-cta="book-a-call"]',
  );
}

function getFocusable(container: HTMLElement) {
  return [
    ...container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
    ),
  ].filter(
    (el) =>
      !el.hasAttribute("disabled") &&
      el.getAttribute("aria-hidden") !== "true" &&
      getComputedStyle(el).display !== "none",
  );
}

type ContactModalHost = HTMLElement & {
  __adimiPrevFocus?: HTMLElement | null;
  __adimiContactBusy?: boolean;
};

function contactModalParts(modal: HTMLElement) {
  const backdrop = modal.querySelector<HTMLElement>(
    ".adimi-contact-modal__backdrop",
  );
  const dialog =
    modal.querySelector<HTMLElement>(".adimi-contact-modal__dialog") ||
    modal.querySelector<HTMLElement>('[role="dialog"]');
  const bits = [
    ...modal.querySelectorAll<HTMLElement>(
      ".adimi-contact-modal__close, .adimi-contact-card__eyebrow, .adimi-contact-card__intro, .adimi-contact-list > li",
    ),
  ];
  const intro = modal.querySelector<HTMLElement>(".adimi-contact-card__intro");
  return { backdrop, dialog, bits, intro };
}

function finishCloseContactModal(modal: ContactModalHost) {
  modal.hidden = true;
  modal.classList.remove("is-active", "is-animating");
  modal.removeAttribute("data-active");
  modal.style.display = "none";
  modal.style.visibility = "hidden";
  modal.style.opacity = "0";
  modal.style.pointerEvents = "none";
  document.documentElement.classList.remove("adimi-contact-open");
  modal.__adimiContactBusy = false;

  const prev = modal.__adimiPrevFocus;
  if (prev && typeof prev.focus === "function") {
    prev.focus({ preventScroll: true });
  }
}

function openContactModal(modal: HTMLElement) {
  const host = modal as ContactModalHost;
  if (host.__adimiContactBusy && modal.classList.contains("is-active")) return;

  const previouslyFocused = document.activeElement as HTMLElement | null;
  host.__adimiPrevFocus = previouslyFocused;

  modal.hidden = false;
  modal.classList.add("is-active", "is-animating");
  modal.setAttribute("data-active", "true");
  modal.style.display = "flex";
  modal.style.visibility = "visible";
  modal.style.opacity = "1";
  modal.style.pointerEvents = "auto";
  document.documentElement.classList.add("adimi-contact-open");

  const dialog =
    modal.querySelector<HTMLElement>('[role="dialog"]') || modal;
  const focusables = getFocusable(modal);
  (focusables[0] || dialog).focus({ preventScroll: true });

  const { backdrop, dialog: panel, bits, intro } = contactModalParts(modal);
  const gsap = window.gsap;

  if (!gsap || prefersReducedMotion() || !backdrop || !panel) {
    // Drop is-animating on next frame so CSS enter transitions can run.
    requestAnimationFrame(() => {
      modal.classList.remove("is-animating");
    });
    return;
  }

  host.__adimiContactBusy = true;
  gsap.killTweensOf([backdrop, panel, ...bits]);
  gsap.set(backdrop, { opacity: 0 });
  gsap.set(panel, { opacity: 0, y: 28, scale: 0.94 });
  if (bits.length) gsap.set(bits, { opacity: 0, y: 16 });

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    onComplete: () => {
      modal.classList.remove("is-animating");
      host.__adimiContactBusy = false;
      gsap.set([backdrop, panel, ...bits], {
        clearProps: "transform,opacity,scale",
      });
    },
  });
  tl.to(backdrop, { opacity: 1, duration: 0.48, ease: "power2.out" }, 0).to(
    panel,
    { opacity: 1, y: 0, scale: 1, duration: 0.62 },
    0.04,
  );
  const rest = intro ? bits.filter((bit) => bit !== intro) : bits;
  if (rest.length) {
    tl.to(
      rest,
      { opacity: 1, y: 0, duration: 0.48, stagger: 0.055, ease: "power2.out" },
      0.16,
    );
  }
  if (intro) {
    tl.to(
      intro,
      { opacity: 0.7, y: 0, duration: 0.48, ease: "power2.out" },
      0.2,
    );
  }
}

function closeContactModal(modal: HTMLElement) {
  const host = modal as ContactModalHost;
  if (!modal.classList.contains("is-active") && modal.hidden) return;
  if (host.__adimiContactBusy && modal.classList.contains("is-closing")) return;

  const { backdrop, dialog: panel, bits } = contactModalParts(modal);
  const gsap = window.gsap;

  if (!gsap || prefersReducedMotion() || !backdrop || !panel) {
    finishCloseContactModal(host);
    return;
  }

  host.__adimiContactBusy = true;
  modal.classList.add("is-animating", "is-closing");
  gsap.killTweensOf([backdrop, panel, ...bits]);

  const tl = gsap.timeline({
    defaults: { ease: "power2.in" },
    onComplete: () => {
      modal.classList.remove("is-closing");
      gsap.set([backdrop, panel, ...bits], {
        clearProps: "transform,opacity,scale",
      });
      finishCloseContactModal(host);
    },
  });
  if (bits.length) {
    tl.to(
      bits,
      { opacity: 0, y: -10, duration: 0.22, stagger: 0.03 },
      0,
    );
  }
  tl.to(
    panel,
    { opacity: 0, y: 18, scale: 0.96, duration: 0.34 },
    bits.length ? 0.04 : 0,
  ).to(backdrop, { opacity: 0, duration: 0.32 }, 0.08);
}

/**
 * Slater toggles menu via GSAP display + `.btn-menu_label.is-active`.
 * Our CSS X morph needs `.btn-menu.is-open` / `html.adimi-menu-open`.
 */
function initAdimiMenuBurger() {
  const btn = document.querySelector<HTMLElement>(
    "[data-adimi-burger], .btn-menu",
  );
  const modal = document.querySelector<HTMLElement>('[data-modal-menu="mob"]');
  if (!btn || !modal) return;

  const isOpen = () => {
    const labels = [...btn.querySelectorAll(".btn-menu_label")];
    // After Slater open: Close label (2nd) becomes is-active
    if (labels[1]?.classList.contains("is-active")) return true;

    const style = getComputedStyle(modal);
    if (style.display === "none" || style.visibility === "hidden") return false;
    if (modal.classList.contains("is-active")) return true;
    if (modal.getAttribute("data-active") === "true") return true;
    return Number.parseFloat(style.opacity || "0") > 0.05 && style.display !== "none";
  };

  const sync = () => {
    const open = isOpen();
    btn.classList.toggle("is-open", open);
    document.documentElement.classList.toggle("adimi-menu-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  };

  const observer = new MutationObserver(() => sync());
  observer.observe(modal, {
    attributes: true,
    attributeFilter: ["style", "class", "data-active", "hidden"],
  });
  btn.querySelectorAll(".btn-menu_label").forEach((label) => {
    observer.observe(label, {
      attributes: true,
      attributeFilter: ["class"],
    });
  });

  document.addEventListener(
    "click",
    (event) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest("[data-modal-menu-btn]") ||
        target.closest('[data-modal-close="mob"]') ||
        target.closest(".modal.menu [data-modal-close]") ||
        target.closest(".modal.menu [data-modal-over]")
      ) {
        window.setTimeout(sync, 30);
        window.setTimeout(sync, 120);
        window.setTimeout(sync, 420);
      }
    },
    true,
  );

  sync();
}

function initTimelineLightbox() {
  const root = document.querySelector<HTMLElement>("[data-adimi-lightbox]");
  const img = root?.querySelector<HTMLImageElement>(".adimi-lightbox__img");
  const stage = root?.querySelector<HTMLElement>(".adimi-lightbox__stage");
  if (!root || !img || !stage) return;

  let busy = false;
  let prevFocus: HTMLElement | null = null;
  const reduced = prefersReducedMotion();

  const setOpen = (open: boolean) => {
    root.hidden = !open;
    root.classList.toggle("is-active", open);
    root.setAttribute("aria-hidden", open ? "false" : "true");
    root.style.display = open ? "flex" : "none";
    root.style.visibility = open ? "visible" : "hidden";
    root.style.opacity = open ? "1" : "0";
    root.style.pointerEvents = open ? "auto" : "none";
    document.documentElement.classList.toggle("adimi-lightbox-open", open);
  };

  const close = () => {
    if (busy || !root.classList.contains("is-active")) return;
    busy = true;
    const gsap = window.gsap;
    const finish = () => {
      setOpen(false);
      img.removeAttribute("src");
      img.alt = "";
      busy = false;
      prevFocus?.focus?.({ preventScroll: true });
      prevFocus = null;
    };

    if (!gsap || reduced) {
      finish();
      return;
    }

    gsap
      .timeline({ onComplete: finish })
      .to(img, { opacity: 0, scale: 0.94, duration: 0.28, ease: "power2.in" }, 0)
      .to(root, { opacity: 0, duration: 0.28, ease: "power2.in" }, 0);
  };

  const open = (source: HTMLImageElement) => {
    if (busy) return;
    const src = source.currentSrc || source.src;
    if (!src) return;

    busy = true;
    prevFocus = document.activeElement as HTMLElement | null;
    img.src = src;
    img.alt = source.alt || "";
    setOpen(true);

    const gsap = window.gsap;
    if (!gsap || reduced) {
      img.style.opacity = "1";
      img.style.transform = "none";
      busy = false;
      root.querySelector<HTMLElement>("[data-adimi-lightbox-close]")?.focus({
        preventScroll: true,
      });
      return;
    }

    gsap.set(root, { opacity: 0 });
    gsap.set(img, { opacity: 0, scale: 0.92 });
    gsap
      .timeline({
        onComplete: () => {
          busy = false;
          root
            .querySelector<HTMLElement>(".adimi-lightbox__close")
            ?.focus({ preventScroll: true });
        },
      })
      .to(root, { opacity: 1, duration: 0.32, ease: "power2.out" }, 0)
      .to(
        img,
        { opacity: 1, scale: 1, duration: 0.46, ease: "power3.out" },
        0.04,
      );
  };

  document.querySelectorAll<HTMLElement>(
    ".adimi-timeline__media, .adimi-timeline__gallery .adimi-timeline__shot",
  ).forEach((wrap) => {
    if (wrap.dataset.adimiLightboxBound === "1") return;
    wrap.dataset.adimiLightboxBound = "1";
    wrap.setAttribute("role", "button");
    wrap.setAttribute("tabindex", "0");
    wrap.setAttribute("data-i18n-aria", "lightbox.open");
    wrap.setAttribute(
      "aria-label",
      messages[document.documentElement.dataset.adimiLang as AdimiLang]
        ?.["lightbox.open"] || "Open image preview",
    );

    const trigger = () => {
      const source = wrap.querySelector("img");
      if (source) open(source);
    };

    wrap.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      trigger();
    });
    wrap.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      trigger();
    });
  });

  root.querySelectorAll("[data-adimi-lightbox-close]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      close();
    });
  });

  stage.addEventListener("click", (event) => {
    // Clicks on the image itself shouldn't close; backdrop/close handle that.
    event.stopPropagation();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && root.classList.contains("is-active")) {
      close();
    }
  });
}

function initGetInTouchFallback() {
  const modal = getContactModal();
  if (!modal) return;

  document.addEventListener(
    "click",
    (event) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const openBtn = target.closest(
        '[data-modal-cta-btn="book-a-call"]',
      ) as HTMLElement | null;
      if (openBtn) {
        event.preventDefault();
        event.stopPropagation();
        openContactModal(modal);
        return;
      }

      const closeBtn = target.closest(
        ".adimi-contact-modal [data-modal-close]",
      ) as HTMLElement | null;
      if (closeBtn) {
        event.preventDefault();
        event.stopPropagation();
        closeContactModal(modal);
      }
    },
    true,
  );

  document.addEventListener("keydown", (event) => {
    if (!modal.classList.contains("is-active")) return;

    if (event.key === "Escape") {
      closeContactModal(modal);
      return;
    }

    if (event.key !== "Tab") return;
    const focusables = getFocusable(modal);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

/** Wrap plain button/link text in the desktop Get-in-touch dual-line hover. */
function enhanceDualLineHover(el: HTMLElement) {
  if (el.dataset.adimiSwap === "1") return;
  if (el.closest("[data-preloader], [data-master-preloader]")) return;

  if (
    el.querySelector(
      ':scope > .nav-item_label [hover="text"], :scope > .adimi-swap-label [hover="text"]',
    )
  ) {
    el.setAttribute("hover-nav-item-l2", "");
    el.dataset.adimiSwap = "1";
    return;
  }

  const hostKey = el.getAttribute("data-i18n");
  const keepOutside = el.querySelector(
    ":scope > .adimi-arch-bio__ico, :scope > .adimi-contact-ico",
  );
  const wrapTargets: Node[] = [];

  if (keepOutside) {
    const copy = el.querySelector(
      ":scope > .adimi-contact-copy, :scope > [data-i18n], :scope > span:not(.adimi-arch-bio__ico):not(.adimi-contact-ico)",
    );
    if (copy) wrapTargets.push(copy);
    else {
      [...el.childNodes].forEach((node) => {
        if (node === keepOutside) return;
        if (node.nodeType === Node.TEXT_NODE && !node.textContent?.trim()) return;
        if (
          node.nodeType === Node.ELEMENT_NODE ||
          node.nodeType === Node.TEXT_NODE
        ) {
          wrapTargets.push(node);
        }
      });
    }
  } else if (el.childNodes.length) {
    const hasComplexChrome =
      !!el.querySelector("svg") &&
      !el.querySelector("[data-i18n]") &&
      el.children.length > 1;
    if (hasComplexChrome) {
      el.dataset.adimiSwap = "1";
      return;
    }
    [...el.childNodes].forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && !node.textContent?.trim()) return;
      wrapTargets.push(node);
    });
  }

  if (!wrapTargets.length) {
    el.dataset.adimiSwap = "1";
    return;
  }

  const label = document.createElement("span");
  label.className = "nav-item_label adimi-swap-label";

  const line1 = document.createElement("span");
  line1.className = "nav-item_label_text";
  line1.setAttribute("hover", "text");

  const line2 = document.createElement("span");
  line2.className = "nav-item_label_text is-2";
  line2.setAttribute("hover", "text");

  const fragment = document.createDocumentFragment();
  wrapTargets.forEach((node) => fragment.appendChild(node));
  line1.appendChild(fragment);
  line2.innerHTML = line1.innerHTML;

  // Keep i18n on the swap lines so language updates do not wipe the structure.
  if (hostKey) {
    el.removeAttribute("data-i18n");
    line1.setAttribute("data-i18n", hostKey);
    line2.setAttribute("data-i18n", hostKey);
  }

  label.appendChild(line1);
  label.appendChild(line2);

  if (keepOutside && keepOutside.parentElement === el) {
    keepOutside.after(label);
  } else {
    el.appendChild(label);
  }

  el.setAttribute("hover-nav-item-l2", "");
  el.dataset.adimiSwap = "1";
}

function initDualLineHoverButtons() {
  const selectors = [
    ".adimi-footer__links a",
    ".adimi-arch-bio__btn",
    ".adimi-lang button",
    ".adimi-menu-lang button",
    ".adimi-contact-list a",
  ];
  document.querySelectorAll<HTMLElement>(selectors.join(",")).forEach((el) => {
    enhanceDualLineHover(el);
  });
}

const SPLIT_REVEAL_SEL =
  '[data-scroll-reveal="p"], [data-scroll-reveal="h"], [data-scroll-reveal="a"], [data-scroll-reveal="slide"]';

function flattenSplitHost(host: HTMLElement, key: string, text: string) {
  const gsap = window.gsap;
  if (gsap) {
    try {
      gsap.killTweensOf(host);
      gsap.killTweensOf(host.querySelectorAll("*"));
    } catch {
      /* ignore */
    }
  }

  host.innerHTML = "";
  host.removeAttribute("aria-hidden");
  host.style.visibility = "visible";
  host.style.opacity = "1";
  host.style.transform = "none";
  host.style.translate = "none";
  host.style.overflow = "visible";

  const span = document.createElement("span");
  span.setAttribute("data-i18n", key);
  span.textContent = text;
  host.appendChild(span);
  host.setAttribute("aria-label", text);
}

function syncLangSwitcherUI(lang: AdimiLang) {
  document.querySelectorAll("[data-adimi-lang-switch] [data-lang]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-lang") === lang);
  });
}

function applyLanguage(lang: AdimiLang) {
  const dict = messages[lang] || messages.en;
  document.documentElement.lang = lang;
  document.documentElement.dataset.adimiLang = lang;
  // Keep shell LTR — full RTL would break Slater/Webflow layout & motion.
  // Arabic copy still gets correct glyphs; unicode-bidi isolates punctuation.
  document.documentElement.dir = "ltr";

  const flattenedHosts = new Set<HTMLElement>();

  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (!key || !(key in dict)) return;
    const text = dict[key];

    if (el.closest("svg")) {
      el.textContent = text;
      return;
    }

    const host = el.closest<HTMLElement>(SPLIT_REVEAL_SEL);
    if (host) {
      if (flattenedHosts.has(host)) return;
      flattenedHosts.add(host);
      flattenSplitHost(host, key, text);
      return;
    }

    if (
      el.querySelector(".split-line, .split-line-mask, .split-word, .split-char")
    ) {
      el.textContent = text;
      el.style.visibility = "visible";
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }

    el.textContent = text;
  });

  document.querySelectorAll<HTMLElement>("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    if (!key || !(key in dict)) return;
    el.setAttribute("aria-label", dict[key]);
  });

  syncArchCirclePresentation(lang);
  syncLangSwitcherUI(lang);

  try {
    localStorage.setItem("adimi-lang", lang);
  } catch {
    /* ignore */
  }
}

function readSavedLang(): AdimiLang {
  try {
    const saved = localStorage.getItem("adimi-lang");
    if (saved === "en" || saved === "fr" || saved === "ar") return saved;
  } catch {
    /* ignore */
  }
  return "en";
}

function initAdimiI18n() {
  const switchers = [
    ...document.querySelectorAll<HTMLElement>("[data-adimi-lang-switch]"),
  ];

  // Desktop bar must stay on <body> so position:fixed is never trapped.
  // Keep the menu switcher inside the mobile menu (do not move that one).
  switchers.forEach((switcher) => {
    if (switcher.classList.contains("adimi-lang")) {
      if (switcher.parentElement !== document.body) {
        document.body.appendChild(switcher);
      }
    }
  });

  const onSwitchClick = (event: Event) => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest?.("[data-lang]") as HTMLElement | null;
    if (!btn) return;
    const next = btn.getAttribute("data-lang");
    if (next === "en" || next === "fr" || next === "ar") applyLanguage(next);
  };

  switchers.forEach((switcher) => {
    switcher.addEventListener("click", onSwitchClick);
  });

  const lang = readSavedLang();
  document.documentElement.lang = lang;
  document.documentElement.dataset.adimiLang = lang;
  syncArchCirclePresentation(lang);
  syncLangSwitcherUI(lang);

  return {
    /** Apply saved language while the loader still covers the page. */
    applyBehindLoader: async () => {
      await waitForSlaterBoot();
      await waitFrames(2);
      applyLanguage(lang);
    },
  };
}

/** Prefer Slater's short preloader (arch + Adimi mark/load only). */
function preparePreloaderSession() {
  try {
    sessionStorage.setItem("hasVisited", "true");
  } catch {
    /* ignore */
  }
  if (prefersReducedMotion()) {
    document.documentElement.dataset.adimiReduceMotion = "1";
  }
}

/** Keep preloader frame strokes on the theme CSS variable. */
function syncPreloaderDecorStroke(theme: "dark" | "light") {
  const stroke =
    theme === "light" ? "#101a2e" : "rgba(255,255,255,0.82)";
  const width = theme === "light" ? "1.5" : "1";
  const root = document.querySelector<HTMLElement>(".preloader");
  if (root) {
    root.style.setProperty("--adimi-pl-line", stroke);
    root.style.setProperty("--adimi-pl-line-w", width);
    root.style.setProperty("--_colors---base-1000--line", stroke);
  }
  document
    .querySelectorAll<SVGLineElement>(
      ".preloader .preloader_bg_decor line, .preloader .decor line",
    )
    .forEach((line) => {
      line.setAttribute("stroke", "var(--adimi-pl-line, #fff)");
      line.setAttribute("stroke-width", width);
      line.style.stroke = "";
      line.style.strokeWidth = "";
      line.style.color = "";
    });
}

/**
 * Keep the loader up (adimi-boot-hold) until prefs are applied, then dismiss.
 * Slater may finish its timeline earlier — CSS hold keeps coverage until ready.
 */
function releasePreloaderHandoff() {
  const html = document.documentElement;
  html.classList.remove("adimi-boot-hold", "adimi-boot-lock");
  html.classList.add("adimi-preloader-done");
  html.style.removeProperty("overflow");
  document.body.style.removeProperty("overflow");
  document.body.style.removeProperty("padding-right");
  html.style.removeProperty("--scrollbar-width");

  const pre = document.querySelector<HTMLElement>("[data-preloader]");
  if (pre) {
    pre.style.pointerEvents = "none";
    pre.style.display = "none";
  }
  document.querySelector("[data-master-preloader]")?.remove();

  try {
    const lenis = (window as Window & { lenis?: { start?: () => void } }).lenis;
    lenis?.start?.();
  } catch {
    /* ignore */
  }
}

/** True when Slater has already set the preloader to display:none (ignoring hold CSS). */
function slaterPreloaderFinished() {
  const pre = document.querySelector<HTMLElement>("[data-preloader]");
  if (!pre) return true;
  // Inline style from GSAP, or computed without our hold class
  if (pre.style.display === "none") return true;
  if (!document.documentElement.classList.contains("adimi-boot-hold")) {
    return getComputedStyle(pre).display === "none";
  }
  return false;
}

function waitForSlaterPreloaderFinished(timeoutMs = 5000) {
  return new Promise<void>((resolve) => {
    if (slaterPreloaderFinished()) {
      resolve();
      return;
    }
    const started = Date.now();
    const tick = () => {
      if (slaterPreloaderFinished() || Date.now() - started > timeoutMs) {
        resolve();
        return;
      }
      window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  });
}

/** Load classic libs in order, then Slater (same as the static extract). */
export async function loadMirrorRuntime() {
  if (started) return;
  started = true;

  preparePreloaderSession();
  document.documentElement.classList.add("adimi-boot-hold", "adimi-boot-lock");
  loadStylesheet(LENIS_CSS);

  // Preserve plugin order requirements; parallelize only independent downloads.
  await loadScript("/assets/vendor/jquery/jquery-3.5.1.min.js");
  await loadScript("/assets/vendor/webflow/webflow.js");
  await Promise.all([
    loadScript("/assets/vendor/barba/barba-core.js"),
    loadScript("/assets/vendor/gsap/gsap.min.js"),
    loadScript("/assets/vendor/lenis/lenis.min.js"),
  ]);
  await Promise.all([
    loadScript("/assets/vendor/gsap/ScrollTrigger.min.js"),
    loadScript("/assets/vendor/gsap/SplitText.min.js"),
    loadScript("/assets/vendor/gsap/CustomEase.min.js"),
  ]);

  // Stub unused lottie global so animation bootstrap cannot throw if referenced.
  if (!window.lottie) {
    window.lottie = {
      loadAnimation: () => ({ goToAndStop: () => undefined }),
    };
  }

  await loadSlaterModule();

  const themeApi = initAdimiThemeToggle();
  syncPreloaderDecorStroke(
    document.documentElement.dataset.adimiTheme === "light" ? "light" : "dark",
  );
  initGetInTouchFallback();
  initTimelineLightbox();
  initAdimiMenuBurger();
  initDualLineHoverButtons();
  const i18nApi = initAdimiI18n();
  initAdimiTimeline();
  initArchBioReveal();
  initArchCircleTextMobileScrub();
  initHeaderLogoSpinGuard();
  initMobileHeaderLogoExit();
  initScrollBarMobile();

  // Apply language + hero theme behind the loader, then dismiss together.
  await i18nApi.applyBehindLoader();
  initDualLineHoverButtons();
  themeApi.syncBehindLoader();
  await decodeActiveHeroImage();
  await waitForSlaterPreloaderFinished(4500);
  await waitFrames(1);
  releasePreloaderHandoff();
}
