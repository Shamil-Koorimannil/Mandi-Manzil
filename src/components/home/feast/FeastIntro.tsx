"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./feast.module.css";
import type { FeastScene } from "./feastScene";

type Mode = "idle" | "live" | "static";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (v: number, from: number, to: number) => {
  const t = clamp01((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** Scroll-driven 3D opening. Text is server-rendered; WebGL loads afterwards and fades in. */
export function FeastIntro() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const opening = useRef<HTMLDivElement>(null);
  const pour = useRef<HTMLDivElement>(null);
  const reveal = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("idle");

  useEffect(() => {
    const root = section.current;
    const surface = canvas.current;
    if (!root || !surface) return;

    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMode("static");
      return;
    }

    let scene: FeastScene | null = null;
    let cancelled = false;
    let frame = 0;
    let onScreen = true;
    let progress = -1;
    let last = 0;

    const readProgress = () => {
      const rect = root.getBoundingClientRect();
      return clamp01(-rect.top / Math.max(1, rect.height - window.innerHeight));
    };

    const place = (el: HTMLElement | null, opacity: number, shift: number, centred: boolean) => {
      if (!el) return;
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(0, calc(${centred ? "-50%" : "0px"} + ${shift.toFixed(1)}px), 0)`;
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const delta = Math.min(.05, (now - last) / 1000 || .016);
      last = now;
      const target = readProgress();
      progress = progress < 0 ? target : progress + (target - progress) * (1 - Math.exp(-delta * 9));
      const p = progress;

      root.style.setProperty("--p", p.toFixed(4));
      root.style.setProperty("--exit", ramp(p, .92, 1).toFixed(4));
      const wide = window.innerWidth > 760;
      place(opening.current, 1 - ramp(p, .07, .17), -ramp(p, .05, .18) * 90, false);
      place(pour.current, ramp(p, .3, .38) * (1 - ramp(p, .57, .63)), (1 - ramp(p, .3, .38)) * 50 - ramp(p, .57, .63) * 50, wide);
      place(reveal.current, ramp(p, .68, .77), (1 - ramp(p, .68, .77)) * 50, wide);
      scene?.render(p, now / 1000, delta);
    };

    const sync = () => {
      const run = onScreen && !document.hidden;
      if (run && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!run && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const fail = () => {
      if (cancelled) return;
      cancelled = true;
      cancelAnimationFrame(frame);
      frame = 0;
      scene?.dispose();
      scene = null;
      for (const el of [opening.current, pour.current, reveal.current]) el?.removeAttribute("style");
      setMode("static");
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (!cancelled) sync();
    });
    observer.observe(root);
    const onVisibility = () => { if (!cancelled) sync(); };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        scene?.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
      }
    };
    // Phones: press and hold on the rice to push it away, like the mouse does on desktop.
    // Passive listeners, so the page still scrolls under the finger.
    const onTouch = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) scene?.setPointer((touch.clientX / window.innerWidth) * 2 - 1, 1 - (touch.clientY / window.innerHeight) * 2);
    };
    const onTouchEnd = (e: TouchEvent) => { if (!e.touches.length) scene?.releasePointer(); };
    const onLost = (e: Event) => { e.preventDefault(); fail(); };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointer, { passive: true });
    root.addEventListener("touchstart", onTouch, { passive: true });
    root.addEventListener("touchmove", onTouch, { passive: true });
    root.addEventListener("touchend", onTouchEnd, { passive: true });
    root.addEventListener("touchcancel", onTouchEnd, { passive: true });
    surface.addEventListener("webglcontextlost", onLost);
    sync();

    // Let the headline paint before fetching and starting three.js.
    const timer = window.setTimeout(async () => {
      try {
        const { createFeastScene } = await import("./feastScene");
        if (cancelled) return;
        const created = await createFeastScene(surface);
        if (cancelled) { created.dispose(); return; }
        scene = created;
        setMode("live");
      } catch {
        fail();
      }
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      root.removeEventListener("touchstart", onTouch);
      root.removeEventListener("touchmove", onTouch);
      root.removeEventListener("touchend", onTouchEnd);
      root.removeEventListener("touchcancel", onTouchEnd);
      surface.removeEventListener("webglcontextlost", onLost);
      scene?.dispose();
    };
  }, []);

  return (
    <section ref={section} className={styles.section} data-mode={mode} aria-label="The feast of Arabia">
      <div className={styles.stage}>
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        {mode === "static" && (
          <div className={styles.poster}>
            <Image src="/images/feast/mandi-top.webp" alt="" fill sizes="86vw" />
          </div>
        )}

        <div ref={opening} className={`${styles.beat} ${styles.opening}`}>
          <p className={styles.kicker}>Mandi Manzil</p>
          <p className={styles.title}>
            <span className={styles.line}><span>The feast</span></span>{" "}
            <span className={styles.line}><span>of Arabia</span></span>
          </p>
        </div>

        <div ref={pour} className={`${styles.beat} ${styles.side}`}>
          <p className={styles.title}>Every grain finds its place.</p>
        </div>

        <div ref={reveal} className={`${styles.beat} ${styles.side}`}>
          <p className={styles.title}>One plate. Everyone in.</p>
          <p className={styles.copy}>Pull up a seat, reach in and share.</p>
        </div>

        <div className={styles.ui}>
          <p className={styles.hint} aria-hidden="true">Scroll<i /></p>
          <a href="#home-top" className={styles.skip}>Skip intro</a>
          <span className={styles.progress} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
