import type { Metadata } from "next";
import { generatePageMetadata } from "@/lib/metadata";
import { BranchFinderClient } from "@/components/branches/BranchFinderClient";
import styles from "./branches.module.css";

export const metadata: Metadata = generatePageMetadata({
  title: "Branches — 16 Locations in Kerala",
  description:
    "Find your nearest Mandi Manzil restaurant across 16 locations in Kerala including Kozhikode, Thiruvananthapuram, Thrissur, and Kollam.",
  path: "/branches",
  image: "/images/branches/kaipamangalam.jpg",
});

export default function BranchesPage() {
  return (
    <div className={styles.page}>
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <filter id="branches-paint-edge" x="-15%" y="-50%" width="130%" height="200%">
            <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="4" seed="12" />
            <feDisplacementMap in="SourceGraphic" scale="41" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Introduction */}
      <header className={styles.hero}>
        <div className="site-container">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-2.5">
              <span className={`text-[11px] font-mono tracking-[0.2em] uppercase font-semibold ${styles.heroKicker}`}>
                Statewide Network &bull; 16 Outlets
              </span>
              <span className={`w-8 h-[1px] ${styles.heroRule}`} />
            </div>
            <h1 className="font-sans text-4xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-tight leading-[1.06]">
              16 Locations in Kerala.
            </h1>
            <p className={`text-base sm:text-lg font-light mt-4 leading-relaxed max-w-xl ${styles.heroIntro}`}>
              Locate your nearest Mandi Manzil for traditional majlis dine-in seating, takeaway, and direct local orders.
            </p>
          </div>
        </div>
      </header>

      {/* Location Directory Component */}
      <div className="site-container">
        <BranchFinderClient />
      </div>
    </div>
  );
}
