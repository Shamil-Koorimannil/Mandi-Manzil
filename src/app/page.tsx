import type { Metadata } from "next";
import { HomeScrollMotion } from "@/components/home/HomeScrollMotion";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { IntroVideo } from "@/components/home/IntroVideo";
import { PlatterHero } from "@/components/home/PlatterHero";
import { PopularMenu } from "@/components/home/PopularMenu";
import { BRANCHES } from "@/data/branches";
import { generatePageMetadata } from "@/lib/metadata";
import styles from "./home.module.css";

export const metadata: Metadata = generatePageMetadata({
  title: "Mandi Manzil | Authentic Wood-Fired Yemeni Mandi in Kerala",
  description: "Kerala's premier destination for authentic wood-fired Yemeni mandi, fragrant basmati and generous shared platters.",
  path: "",
  image: "/images/showcase/top-shot-platter.jpg",
});

export default function HomePage() {
  return (
    <>
    <IntroVideo />
    <HomeScrollMotion>
      <PlatterHero story={
        <div className={styles.storyCopy}>
          <p className="editorial-kicker">Our Yemeni roots</p>
          <h2 id="home-story-heading">Slow-cooked over wood fire.</h2>
          <p>We cook our mandi in clay ovens and serve it over fragrant basmati with garlic toum, salata hara and warm broth. Bring someone to share it with.</p>
          <Link href="/about-us" className={styles.storyButton}>
            Our story <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      } />

      <PopularMenu />

      <section className={styles.visitSection} aria-labelledby="home-visit-heading">
        <div className={`site-container ${styles.visitContent}`}>
          <div>
            <h2 id="home-visit-heading">Find a table near you.</h2>
            <p>Visit one of our {BRANCHES.length} branches across Kerala.</p>
          </div>
          <Link href="/branches" className="btn-primary">
            <MapPin size={17} aria-hidden="true" /> Find a branch
          </Link>
          <a href="#home-top" className={styles.textLink}>Back to top</a>
        </div>
      </section>
    </HomeScrollMotion>
    </>
  );
}
