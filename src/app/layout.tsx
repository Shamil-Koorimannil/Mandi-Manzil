import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { PageTransition } from "@/components/motion/PageTransition";
import { RESTAURANT_SCHEMA } from "@/lib/metadata";

export const metadata: Metadata = {
  title: "Mandi Manzil | Authentic Arabian Mandi Restaurants & Delivery",
  description:
    "Discover Mandi Manzil the best Mandi in Kerala! Explore top-rated Mandi restaurants, authentic Arabian flavors, dine-in spots, & online delivery across 16 branches.",
  metadataBase: new URL("https://mandimanzil.com"),
  alternates: {
    canonical: "https://mandimanzil.com",
  },
  icons: {
    icon: "/brand/favicon.jpg",
    apple: "/brand/favicon.jpg",
  },
  openGraph: {
    title: "Mandi Manzil | Authentic Arabian Mandi Restaurants & Delivery",
    description:
      "Discover Mandi Manzil the best Mandi in Kerala! Explore top-rated Mandi restaurants, authentic Arabian flavors, dine-in spots, & online delivery.",
    url: "https://mandimanzil.com",
    siteName: "Mandi Manzil",
    images: [
      {
        url: "https://mandimanzil.com/wp-content/uploads/2025/05/featured.jpg",
        width: 1920,
        height: 1080,
        alt: "Mandi Manzil Authentic Arabian Dining",
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

// Served from this site and preloaded, so text never waits on Google's servers.
// Only the weights the site uses. The one italic (menu heading) loads on its own, without preloading.
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins-src",
});
const poppinsItalic = Poppins({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
  preload: false,
  variable: "--font-poppins-italic",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${poppins.variable} ${poppinsItalic.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(RESTAURANT_SCHEMA) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#0C0B0C] text-[#EDECEE] selection:bg-[#FCCB1C] selection:text-[#141314]">
        <CustomCursor />
        <PageTransition />
        <SmoothScroll>
          <Header />
          <main className="flex-grow">{children}</main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
