import { useEffect, useRef, useState } from "react";
import pageBodyUrl from "../mirror/page-body.html?url";
import { loadMirrorRuntime } from "../runtime/loadMirrorRuntime";

/**
 * Mounts the page markup once and boots the animation runtime.
 * React must not reconcile this subtree afterward — GSAP mutates the DOM in place.
 * HTML is fetched as a separate asset so it is not inlined into the JS bundle.
 */
export function PortfolioPage() {
  const hostRef = useRef<HTMLDivElement>(null);
  const bootedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || bootedRef.current) return;
    bootedRef.current = true;

    let cancelled = false;

    void (async () => {
      try {
        const res = await fetch(pageBodyUrl);
        if (!res.ok) throw new Error(`Failed to load page (${res.status})`);
        const html = await res.text();
        if (cancelled) return;
        host.innerHTML = html;
        await loadMirrorRuntime();
      } catch (err) {
        if (cancelled) return;
        console.error(err);
        setError(err instanceof Error ? err.message : "Failed to load page");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="portfolio-host" role="alert" style={{ padding: "2rem" }}>
        {error}
      </div>
    );
  }

  return <div ref={hostRef} className="portfolio-host" />;
}
