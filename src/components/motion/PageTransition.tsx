"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const COVER_MS = 680;
const REVEAL_MS = 900;
/** Steam puffs: [left %, size vmax, how far it rises vh, delay ms, sideways drift vw]. Fixed, so every visit looks the same. */
const PUFFS: [number, number, number, number, number][] = [
  [8, 46, 78, 0, 4], [26, 54, 92, 60, -3], [44, 50, 70, 20, 2], [62, 58, 96, 90, -4], [82, 48, 80, 40, 3],
  [96, 52, 88, 110, -2], [16, 40, 52, 140, 5], [36, 44, 112, 170, -5], [54, 42, 58, 120, 4], [74, 46, 108, 200, -3],
  [90, 38, 60, 150, 2], [2, 36, 104, 220, 3], [48, 60, 128, 240, -2], [20, 50, 132, 260, 4], [80, 54, 126, 280, -4],
];

/** If the next page is slow to arrive, never leave the panel up longer than this. */
const FAILSAFE_MS = 4000;

/**
 * Billows steam up over the screen between pages.
 * Same-site links are intercepted: steam rises and covers, the route changes underneath, then the steam drifts away upward.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const state = useRef<"idle" | "covering" | "covered">("idle");
  const target = useRef<string | null>(null);
  const failsafe = useRef<number | undefined>(undefined);

  const reveal = () => {
    const el = panel.current;
    window.clearTimeout(failsafe.current);
    if (!el || state.current === "idle") return;
    state.current = "idle";
    target.current = null;
    el.dataset.state = "reveal";
    window.setTimeout(() => {
      if (state.current === "idle") el.dataset.state = "idle";
    }, REVEAL_MS);
  };

  // The new page has rendered: slide the panel away.
  useEffect(() => {
    // A short timer rather than animation frames, so it also fires in background tabs.
    if (state.current === "covered") window.setTimeout(reveal, 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target && link.target !== "_self" || link.hasAttribute("download") || link.dataset.noTransition !== undefined) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Same page (only the hash or query differs): let the browser and smooth scroll handle it.
      if (url.pathname === window.location.pathname) return;
      if (reduced.matches) return;

      event.preventDefault();
      if (state.current !== "idle") return;
      const href = url.pathname + url.search + url.hash;
      target.current = href;
      router.prefetch(href);
      const el = panel.current;
      if (!el) { router.push(href); return; }
      state.current = "covering";
      // Restart from the right-hand side even if the last sweep is still leaving.
      el.dataset.state = "idle";
      void el.offsetWidth;
      el.dataset.state = "cover";
      window.setTimeout(() => {
        if (state.current !== "covering" || target.current !== href) return;
        state.current = "covered";
        router.push(href);
        failsafe.current = window.setTimeout(reveal, FAILSAFE_MS);
      }, COVER_MS);
    };

    // Back/forward buttons: no cover, just make sure nothing is left on screen.
    const onPop = () => { if (state.current !== "idle") reveal(); };

    document.addEventListener("click", onClick, { capture: true });
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("popstate", onPop);
      window.clearTimeout(failsafe.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <div ref={panel} className="page-transition" data-state="idle" aria-hidden="true">
      <div className="page-transition__veil" />
      {PUFFS.map(([x, size, rise, delay, drift], index) => (
        <span
          key={index}
          className="page-transition__puff"
          style={{ "--x": `${x}%`, "--s": `${size}vmax`, "--rise": `${rise}vh`, "--d": `${delay}ms`, "--dx": `${drift}vw` } as React.CSSProperties}
        />
      ))}
      <div className="page-transition__mark">
        <span>Mandi Manzil</span>
      </div>
    </div>
  );
}
