"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { DISHES, type Dish } from "@/data/dishes";
import styles from "@/app/home.module.css";

const categories = ["all", "classic", "specialty", "fusion"] as const;

export function PopularMenu() {
  const [category, setCategory] = useState<Dish["category"] | "all">("all");
  const [query, setQuery] = useState("");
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
              <button key={option} type="button" aria-pressed={category === option} onClick={() => setCategory(option)}>
                {option}
              </button>
            ))}
          </div>
          <input type="search" aria-label="Search dishes" placeholder="Search dishes" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        {dishes.length > 0 ? (
          <ul className={styles.popularGrid}>
            {dishes.map((dish) => (
              <li key={dish.id}>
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
