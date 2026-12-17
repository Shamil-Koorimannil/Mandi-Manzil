"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DISHES } from "@/data/dishes";
import styles from "@/app/home.module.css";

const featuredPlatters = DISHES.filter(({ id }) =>
  ["chicken-mandi", "spicy-mandi", "alfaham-mandi", "mutton-mandi"].includes(id),
);

const AUTO_ADVANCE_MS = 3000;

export function PlatterHero({ story }: { story: React.ReactNode }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeDish = featuredPlatters[activeIndex];
  const count = featuredPlatters.length;

  // Auto-advance to the next dish. Keyed on activeIndex so a manual pick restarts the 3 s timer.
  useEffect(() => {
    const timer = window.setTimeout(() => setActiveIndex((index) => (index + 1) % count), AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, count]);

  return (
    <section className={styles.hero} aria-labelledby="home-hero-heading" data-home-hero>
      <div className={`site-container ${styles.heroGrid}`}>
        <div className={styles.copySlot}>
        <div className={styles.heroCopy} data-hero-copy>
          <p className={`editorial-kicker ${styles.heroKicker}`}>The Feast Of Arabia</p>
          <h1 id="home-hero-heading" aria-live="polite">{activeDish.name}</h1>
          <p className={styles.heroIntro}>{activeDish.description}</p>

          <div className={styles.heroActions}>
            <Link href="/branches" className={styles.heroOrder}>Find a branch</Link>
            <Link href="/menu" className={styles.textLink}>View menu</Link>
          </div>

          <div className={styles.orbitControls} aria-label="Featured platter controls">
            <button type="button" onClick={() => setActiveIndex((index) => (index + count - 1) % count)}>
              <ArrowLeft size={16} aria-hidden="true" /> Previous
            </button>
            <button type="button" onClick={() => setActiveIndex((index) => (index + 1) % count)}>
              Next <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

          <div className={styles.storyOverlay} data-story-copy>{story}</div>
        </div>

        <div className={styles.platterStage} data-platter-stage onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const bounds = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--leaf-x", `${((event.clientX - bounds.left) / bounds.width - .5) * 24}px`);
          event.currentTarget.style.setProperty("--leaf-y", `${((event.clientY - bounds.top) / bounds.height - .5) * 20}px`);
          event.currentTarget.style.setProperty("--tilt-y", `${((event.clientX - bounds.left) / bounds.width - .5) * 16}deg`);
          event.currentTarget.style.setProperty("--tilt-x", `${(.5 - (event.clientY - bounds.top) / bounds.height) * 16}deg`);
        }} onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--leaf-x");
          event.currentTarget.style.removeProperty("--leaf-y");
          event.currentTarget.style.removeProperty("--tilt-x");
          event.currentTarget.style.removeProperty("--tilt-y");
        }}>
          <div className={styles.platterAccents} aria-hidden="true"><span /><span /><span /></div>
          <div className={styles.orbitTrack} role="group" aria-label="Choose a featured mandi">
            {featuredPlatters.map((dish, index) => {
              const slot = (index - activeIndex + count) % count;
              return (
                <button
                  key={dish.id}
                  type="button"
                  className={styles.orbitDish}
                  data-slot={slot}
                  aria-label={dish.name}
                  aria-pressed={slot === 0}
                  onClick={() => setActiveIndex(index)}
                >
                  <Image src={dish.image} alt="" fill priority={index === 0}
                    loading={index === 0 ? undefined : "eager"}
                    sizes="(max-width: 760px) 70vw, 45vw" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
