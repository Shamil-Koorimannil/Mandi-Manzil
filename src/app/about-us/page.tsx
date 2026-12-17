import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Flame, Heart, Users } from "lucide-react";
import { generatePageMetadata } from "@/lib/metadata";
import { STORY_PILLARS, CORE_TEAM, BRAND_STORY } from "@/data/story";
import styles from "./about.module.css";

export const metadata: Metadata = generatePageMetadata({
  title: "Our Story - The Heritage of the Hearth",
  description:
    "Learn about Mandi Manzil's heritage, authentic wood-fired Yemeni cooking techniques, and the founding team bringing true Arabian hospitality to Kerala since 2016.",
  path: "/about-us",
  image: "/images/about-story.jpg",
});

export default function AboutUsPage() {
  return (
    <div className={styles.page}>
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <filter id="about-paint-edge" x="-15%" y="-50%" width="130%" height="200%">
            <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="4" seed="12" />
            <feDisplacementMap in="SourceGraphic" scale="41" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <div className="site-container space-y-20 lg:space-y-32">
        
        {/* 1. Compelling Introduction with Large Feature Visual */}
        <div className={styles.hero}>
          <div className={styles.heroCopy}>
            <div className="flex items-center gap-3 mb-2.5">
              <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#765b00] font-semibold">
                Heritage &bull; Established 2016
              </span>
              <span className="w-8 h-[1px] bg-brand-yellow/60" />
            </div>
            <h1 className="font-sans text-4xl sm:text-6xl lg:text-[4.25rem] font-bold text-brand-charcoal-dark tracking-tight leading-[1.06]">
              The Heritage of the Hearth.
            </h1>
            <p className="text-base sm:text-lg text-brand-charcoal font-light mt-4 leading-relaxed max-w-2xl">
              We don&apos;t just serve food - we honor an ancient subterranean roasting tradition, welcoming guests to gather around authentic Yemeni platters.
            </p>
          </div>

          <div className={styles.heroPhoto}>
            <Image
              src="/images/dishes/normal mandi full with rice.png"
              alt="Mandi Manzil chicken mandi platter"
              fill
              priority
              sizes="(max-width: 900px) 82vw, 48vw"
            />
          </div>
        </div>

        {/* 2. Editorial Narrative Moments (Not Generic Mission Cards) */}
        <div className="space-y-16 lg:space-y-24">
          
          {/* Moment 1: The Yemeni Pit Ritual */}
          <div className={`grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center ${styles.firstStory}`}>
            <div className="lg:col-span-6 space-y-4">
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#765b00] font-mono block">
                01 &bull; The Subterranean Hearth
              </span>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-charcoal-dark leading-tight">
                Where the meat perfumes the rice from above.
              </h2>
              <p className="text-base text-brand-charcoal font-light leading-relaxed">
                Mandi was born in Hadhramaut, Yemen. Unlike rice dishes cooked in rapid pots or boiled in gravies, true Mandi is prepared in an airtight clay taboon dug into the earth.
              </p>
              <p className="text-xs sm:text-sm text-brand-charcoal font-light leading-relaxed">
                Aged long-grain basmati rests in a heavy pot at the base, while prime marinated cuts hang directly above on wire grates. As the meat roasts over incandescent wood embers, every drop of seasoned marrow drips down into the rice, imparting a rich, delicate wood smoke aroma.
              </p>
            </div>

            <div className={`lg:col-span-6 ${styles.storyPhoto}`}>
              <Image
                src="/images/about/meat-mandi-platter.webp"
                alt="Meat mandi platter over spiced rice with three dipping sauces"
                fill
                sizes="(max-width: 1024px) 95vw, 608px"
                className="object-cover object-center transform transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
              />
            </div>
          </div>

          {/* Moment 2: The Communal Hospitality */}
          {/* Text left, image right: mirrors Moment 1 so the rows alternate. */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#765b00] font-mono block">
                02 &bull; The Spirit of Majlis
              </span>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-charcoal-dark leading-tight">
                Hospitality measured in generosity.
              </h2>
              <p className="text-base text-brand-charcoal font-light leading-relaxed">
                In traditional Arabian culture, dining is never a solitary transaction. It is a shared ritual where families and friends eat from one circular brass platter.
              </p>
              <p className="text-xs sm:text-sm text-brand-charcoal font-light leading-relaxed">
                At Mandi Manzil, this principle remains unwavering. Every dine-in guest enjoys unlimited fragrant basmati rice refills, rich bowls of spiced Maraq broth, crushed Salata Hara, and garlic Toum.
              </p>
            </div>

            <div className={`lg:col-span-6 ${styles.storyPhoto}`}>
              <Image
                src="/images/about/chicken-mandi-platter.webp"
                alt="Glazed chicken mandi with sesame over rice, served with three sauces"
                fill
                sizes="(max-width: 1024px) 95vw, 608px"
                className="object-cover object-center transform transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
              />
            </div>
          </div>

          {/* Moment 3: The Verified Journey & Dates */}
          <div className="p-8 sm:p-12 rounded-3xl bg-[#fff0bd] border border-black/10 relative">
            <div className="max-w-3xl space-y-3.5">
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#765b00] font-mono block">
                Chronicle &bull; Roots &amp; Evolution
              </span>
              <h3 className="font-sans text-2xl sm:text-3xl font-bold text-brand-charcoal-dark">
                From Malabar Craft to Kerala&apos;s Mandi Destination
              </h3>
              <p className="text-xs sm:text-sm text-brand-charcoal font-light leading-relaxed">
                While our founding team&apos;s culinary roots and regional catering background in Malabar trace back to <strong>2006</strong>, the dedicated <strong>Mandi Manzil</strong> restaurant brand was formally established in <strong>2016</strong> to focus exclusively on slow-cooked Arabic Mandi.
              </p>
              <p className="text-xs sm:text-sm text-brand-charcoal font-light leading-relaxed">
                What began in Calicut has grown steadily across Kerala to 16 welcoming branch locations spanning Kozhikode, Thiruvananthapuram, Thrissur, and Kollam.
              </p>
            </div>
          </div>

        </div>

        {/* 3. Leadership & Managing Partners (Editorial Portrait Gallery) */}
        <div className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-black/10 pb-6">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#765b00] font-mono block mb-2">
                The Stewards of Craft
              </span>
              <h2 className="font-sans text-3xl sm:text-4xl font-bold text-brand-charcoal-dark">
                Core Leadership Team
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-brand-charcoal font-light max-w-sm">
              The managing partners ensuring every branch maintains authentic recipes, wood-fired techniques, and warm service.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 sm:gap-6">
            {CORE_TEAM.map((member) => (
              <div key={member.name} className="space-y-3 group text-center">
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-black/10 bg-[#fff0bd] group-hover:border-brand-yellow/40 transition-colors">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 20vw"
                    className="object-cover object-[50%_22%] filter grayscale group-hover:grayscale-0 transition-all duration-500"
                  />
                </div>
                <div>
                  <h3 className="font-sans text-lg font-bold text-brand-charcoal-dark group-hover:text-[#765b00] transition-colors">
                    {member.name}
                  </h3>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-brand-charcoal block mt-0.5">
                    {member.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Subtle Route to Menu & Branches */}
        <div className="pt-10 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-sans text-2xl font-bold text-brand-charcoal-dark">
              Ready to taste the tradition?
            </h3>
            <p className="text-xs sm:text-sm text-brand-charcoal font-light mt-1">
              Explore our slow-cooked menu or find your nearest branch across Kerala.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/menu" className="btn-primary">
              <span>View The Menu</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/branches" className="btn-secondary">
              <span>Find Branches</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

