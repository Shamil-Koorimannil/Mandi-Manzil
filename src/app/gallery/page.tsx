import type { Metadata } from "next";
import { generatePageMetadata } from "@/lib/metadata";
import { GalleryClient } from "@/components/gallery/GalleryClient";

export const metadata: Metadata = generatePageMetadata({
  title: "Gallery - Curated Visual Archive",
  description:
    "Immerse yourself in authentic Kerala Mandi moments, wood-fired culinary craft, and traditional dining spaces at Mandi Manzil.",
  path: "/gallery",
  image: "/images/gallery/gallery-01.jpg",
});

export default function GalleryPage() {
  return (
    <section aria-label="Gallery" className="min-h-screen bg-brand-charcoal-dark px-3 pb-8 pt-24 sm:px-5 lg:px-8">
      <GalleryClient />
    </section>
  );
}
