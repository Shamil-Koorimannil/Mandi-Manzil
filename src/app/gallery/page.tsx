import type { Metadata } from "next";
import { generatePageMetadata } from "@/lib/metadata";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import styles from "./gallery.module.css";

export const metadata: Metadata = generatePageMetadata({
  title: "Gallery - Curated Visual Archive",
  description:
    "Immerse yourself in authentic Kerala Mandi moments, wood-fired culinary craft, and traditional dining spaces at Mandi Manzil.",
  path: "/gallery",
  image: "/images/gallery/gallery-01.jpg",
});

export default function GalleryPage() {
  return (
    <div className={styles.page}>
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <filter id="gallery-paint-edge" x="-15%" y="-50%" width="130%" height="200%">
            <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="4" seed="12" />
            <feDisplacementMap in="SourceGraphic" scale="41" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <header className={styles.hero}>
        <div className="site-container">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-2.5">
              <span className={`text-[11px] font-mono tracking-[0.2em] uppercase font-semibold ${styles.heroKicker}`}>
                Moments &bull; Feasts &bull; Spaces
              </span>
              <span className={`w-8 h-[1px] ${styles.heroRule}`} />
            </div>
            <h1 className="font-sans text-4xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-tight leading-[1.06]">
              Gallery
            </h1>
            <p className={`text-base sm:text-lg font-light mt-4 leading-relaxed max-w-xl ${styles.heroIntro}`}>
              Wood-fired platters, shared tables and the warm spaces where every Mandi Manzil feast comes together.
            </p>
          </div>
        </div>
      </header>

      <section aria-label="Gallery" className="px-3 sm:px-5 lg:px-8">
        <GalleryClient />
      </section>
    </div>
  );
}
