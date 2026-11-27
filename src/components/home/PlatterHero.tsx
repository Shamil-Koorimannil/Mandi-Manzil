"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, MapPin, Pause, Play } from "lucide-react";
import { DISHES } from "@/data/dishes";
import styles from "@/app/home.module.css";

const featuredPlatters = DISHES.filter(({ id }) =>
  ["chicken-mandi", "spicy-mandi", "alfaham-mandi"].includes(id),
);

export function PlatterHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const activeDish = featuredPlatters[activeIndex];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPlaying(!preference.matches);
    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (!playing || hovered) return;

    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % featuredPlatters.length);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [activeIndex, hovered, playing]);

  return (
    <section className={styles.hero} aria-labelledby="home-hero-heading">
      <div className={`site-container ${styles.heroGrid}`}>
        <div className={styles.heroCopy}>
          <p className={`editorial-kicker ${styles.heroKicker}`}>Wood-fired Yemeni mandi</p>
          <h1 id="home-hero-heading">The Feast <span>of Arabia.</span></h1>
          <p className={styles.heroIntro}>Slow-cooked meat, fragrant basmati and a platter made for sharing.</p>

          <div className={styles.heroActions}>
            <Link href="/menu" className="btn-primary">
              Explore the menu <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/branches" className={styles.textLink}>
              <MapPin size={17} aria-hidden="true" /> Find a branch
            </Link>
          </div>
          <div className={styles.platterControls}>
            <p className={styles.currentPlatter} aria-live={playing ? "off" : "polite"} aria-atomic="true">{activeDish.name}</p>
            <div className={styles.platterOptions} role="group" aria-label="Featured mandi platters">
              {featuredPlatters.map((dish, index) => (
                <button
                  key={dish.id}
                  type="button"
                  aria-label={`Show ${dish.name}`}
                  aria-pressed={index === activeIndex}
                  onClick={() => {
                    setPlaying(false);
                    setActiveIndex(index);
                  }}
                >
                  <Image src={dish.image} alt="" fill sizes="48px" />
                </button>
              ))}
              <button
                type="button"
                className={styles.playbackButton}
                aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                onClick={() => setPlaying(!playing)}
              >
                {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        <div className={styles.platterShowcase}>
          <div
            className={styles.platterStage}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <div className={styles.platterAccents} aria-hidden="true">
              <Image src="/images/showcase/side-toum.jpg" alt="" width={96} height={96} />
              <Image src="/images/showcase/side-maraq.jpg" alt="" width={96} height={96} />
              <span /><span /><span />
            </div>
            {featuredPlatters.map((dish, index) => (
              <div
                key={dish.id}
                className={styles.platterSlide}
                data-active={index === activeIndex}
                aria-hidden={index !== activeIndex}
              >
                <Image
                  src={dish.image}
                  alt={`${dish.name} served over basmati rice on a brass platter`}
                  fill
                  priority={index === 0}
                  loading={index === 0 ? undefined : "eager"}
                  sizes="(max-width: 760px) 88vw, (max-width: 1300px) 52vw, 660px"
                  className={styles.heroPlatter}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
