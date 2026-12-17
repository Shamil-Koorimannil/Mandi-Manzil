"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { DISHES, type Dish } from "@/data/dishes";
import styles from "@/app/home.module.css";

const categories = ["all", "classic", "specialty", "fusion"] as const;

gsap.registerPlugin(Flip);

export function PopularMenu() {
  const [category, setCategory] = useState<Dish["category"] | "all">("all");
  const [query, setQuery] = useState("");
  const grid = useRef<HTMLUListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  /** Note where each card is, then change the list; the cards then slide to their new places. */
  const change = (update: () => void) => {
    const cards = grid.current?.querySelectorAll("li");
    if (cards?.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flipState.current = Flip.getState(cards);
    }
    update();
  };

  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    if (!state || !grid.current) return;
    Flip.from(state, {
      targets: grid.current.querySelectorAll("li"),
      duration: .6,
      ease: "power3.inOut",
      stagger: .04,
      onEnter: (cards) => gsap.fromTo(cards, { opacity: 0, y: 40, rotate: -4 }, { opacity: 1, y: 0, rotate: 0, duration: .55, ease: "power3.out", stagger: .06, delay: .15 }),
    });
  }, [category, query]);
  const dishes = DISHES.filter((dish) =>
    (category === "all" || dish.category === category) &&
    dish.name.toLowerCase().includes(query.trim().toLowerCase()),
  ).slice(0, 4);

  return (
    <section id="popular-menu" className={styles.popularMenu} aria-labelledby="popular-menu-heading">
      <div className="site-container">
        <h2 id="popular-menu-heading">Our popular menu</h2>
        <div className={styles.menuFilters}>
          <div role="group" aria-label="Dish category">
            {categories.map((option) => (
              <button key={option} type="button" aria-pressed={category === option} onClick={() => change(() => setCategory(option))}>
                {option}
              </button>
            ))}
          </div>
          <input type="search" aria-label="Search dishes" placeholder="Search dishes" value={query} onChange={(event) => { const value = event.target.value; change(() => setQuery(value)); }} />
        </div>
        {dishes.length > 0 ? (
          <ul ref={grid} className={styles.popularGrid}>
            {dishes.map((dish) => (
              <li key={dish.id} data-flip-id={dish.id}>
                <div className={styles.popularPhoto}>
                  <Image src={dish.image} alt="" fill sizes="(max-width: 760px) 45vw, 22vw" />
                </div>
                <h3>{dish.name}</h3>
                <p className={styles.popularDescription}>{dish.description}</p>
                <Link href={`/menu#${dish.id}`} aria-label={`View ${dish.name}`}>View dish</Link>
              </li>
            ))}
          </ul>
        ) : <p role="status">No dishes match your search.</p>}
        <Link href="/menu" className={styles.heroOrder}>Explore more</Link>
      </div>
    </section>
  );
}
