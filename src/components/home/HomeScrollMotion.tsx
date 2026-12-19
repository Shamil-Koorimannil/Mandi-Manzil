"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "@/app/home.module.css";

export function HomeScrollMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia(container);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const select = gsap.utils.selector(container);
      const [hero] = select("[data-home-hero]");
      const [menu] = select("#popular-menu");
      const footer = container.closest("main")?.parentElement?.querySelector("footer");

      container.dataset.scrollMotion = "true";

      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: hero,
          start: () => hero.offsetHeight > window.innerHeight ? "bottom bottom" : "top top",
          end: "+=75%",
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
        .fromTo("[data-hero-copy]", { yPercent: 0, autoAlpha: 1 }, { yPercent: -28, autoAlpha: 0, duration: .42 }, 0)
        .fromTo("[data-story-copy]", { yPercent: 24, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .45 }, .42)
        .to(`.${styles.orbitTrack}`, { "--orbit-line-opacity": 0, "--orbit-thumbnail-scale": .5, duration: .36 }, 0)
        .to(`.${styles.orbitDish} img`, { rotate: 9, duration: .8 }, 0)
        .to(`.${styles.platterAccents} span`, { x: (index: number) => (index + 1) * 10, y: (index: number) => 18 + index * 8, duration: .8 }, 0);

      gsap.to("[data-story-copy]", {
        y: -48,
        scrollTrigger: { trigger: menu, start: "top bottom", end: "top 55%", scrub: true },
      });

      // A fixed-size reveal: a percentage of the tall phone menu left a large blank strip.
      gsap.from(menu, {
        clipPath: "inset(72px 0px 0px)",
        scrollTrigger: { trigger: menu, start: "top bottom", end: "top 45%", scrub: true },
      });

      gsap.from(`.${styles.popularGrid} li`, {
        y: 36,
        opacity: .4,
        stagger: .08,
        scrollTrigger: { trigger: menu, start: "top 85%", end: "top 30%", scrub: true },
      });

      gsap.from(`.${styles.popularPhoto} img`, {
        scale: .77,
        stagger: .08,
        scrollTrigger: { trigger: menu, start: "top 80%", end: "top 25%", scrub: true },
      });

      if (footer) {
        gsap.from(footer, {
          clipPath: "inset(70% 0 0 round 2rem 2rem 0 0)",
          y: 30,
          scrollTrigger: { trigger: footer, start: "top bottom", end: "top 60%", scrub: true },
        });
      }

      return () => { delete container.dataset.scrollMotion; };
    });

    return () => media.revert();
  }, []);

  return <div id="home-top" ref={root} className={styles.scrollRoot}>{children}</div>;
}
