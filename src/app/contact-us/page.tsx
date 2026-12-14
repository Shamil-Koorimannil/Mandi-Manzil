import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Phone, Mail, MapPin, ArrowRight } from "lucide-react";
import { generatePageMetadata } from "@/lib/metadata";
import { CONTACT_INFO } from "@/data/navigation";
import { ContactForm } from "@/components/contact/ContactForm";
import styles from "./contact.module.css";

export const metadata: Metadata = generatePageMetadata({
  title: "Contact Us — Guest Relations & Inquiries",
  description:
    "Get in touch with Mandi Manzil. Find direct customer care phone numbers, email support, and flagship location details.",
  path: "/contact-us",
  image: "/images/storefront-sign.webp",
});

export default function ContactUsPage() {
  return (
    <div className={styles.page}>
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <filter id="contact-paint-edge" x="-15%" y="-50%" width="130%" height="200%">
            <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="4" seed="12" />
            <feDisplacementMap in="SourceGraphic" scale="41" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Welcoming Introduction */}
      <header className={styles.hero}>
        <div className="site-container">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-2.5">
              <span className={`text-[11px] font-mono tracking-[0.2em] uppercase font-semibold ${styles.heroKicker}`}>
                Guest Relations &bull; Banquets
              </span>
              <span className={`w-8 h-[1px] ${styles.heroRule}`} />
            </div>
            <h1 className="font-sans text-4xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-tight leading-[1.06]">
              We Welcome You.
            </h1>
            <p className={`text-base sm:text-lg font-light mt-4 leading-relaxed max-w-xl ${styles.heroIntro}`}>
              Whether inquiring about family gatherings, bulk feast catering, or branch dining, our team is at your service.
            </p>
          </div>
        </div>
      </header>

      <div className="site-container">

        {/* Asymmetrical 2-Column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          
          {/* Verified Contact Details & Flagship Feature (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#fff8e8] border border-[#254742]/10 space-y-6">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#765b00] font-bold block mb-1">
                  Central Guest Desk
                </span>
                <h2 className="font-sans text-2xl font-bold text-[#254742]">
                  Mandi Manzil
                </h2>
              </div>

              <div className="space-y-5">
                {/* Phone */}
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#254742]/60 font-mono block">
                    Customer Care Hotline
                  </span>
                  <a
                    href={CONTACT_INFO.telLink}
                    className="font-sans text-2xl font-bold text-[#254742] hover:text-[#765b00] transition-colors block"
                  >
                    {CONTACT_INFO.centralCustomerCare}
                  </a>
                  <p className="text-xs text-[#254742]/60 font-light">Available for catering &amp; statewide inquiries</p>
                </div>

                {/* Email */}
                <div className="space-y-1 pt-3.5 border-t border-[#254742]/10">
                  <span className="text-[10px] uppercase tracking-wider text-[#254742]/60 font-mono block">
                    Direct Email
                  </span>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="text-sm text-[#254742] hover:text-[#765b00] transition-colors font-medium"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </div>

                {/* Flagship */}
                <div className="space-y-1 pt-3.5 border-t border-[#254742]/10">
                  <span className="text-[10px] uppercase tracking-wider text-[#254742]/60 font-mono block">
                    Flagship Kitchen
                  </span>
                  <p className="text-xs sm:text-sm text-[#254742]/80 font-light leading-relaxed">
                    Opposite BSNL, Cheruvannur, Calicut, Kerala 673027
                  </p>
                </div>
              </div>

              {/* Direct Route to Branches */}
              <div className="pt-4 border-t border-[#254742]/10">
                <Link
                  href="/branches"
                  className="btn-secondary w-full text-xs py-2.5 justify-between group"
                >
                  <span>Looking for a Specific Branch?</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Subtle Flagship Architectural Detail */}
            <div className={styles.storefront}>
              <Image
                src="/images/storefront-sign.webp"
                alt="Mandi Manzil storefront with the yellow logo sign"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
              />
            </div>
          </div>

          {/* Compact, Well-Designed Contact Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#fff8e8] border border-[#254742]/10 shadow-[0_16px_40px_-24px_#254742] space-y-5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#765b00] font-bold block mb-1">
                  Message Desk
                </span>
                <h2 className="font-sans text-2xl sm:text-3xl font-bold text-[#254742]">
                  Send Us an Inquiry
                </h2>
                <p className="text-xs text-[#254742]/60 font-light mt-1">
                  We verify and respond to all guest inquiries within one business day.
                </p>
              </div>

              <ContactForm />
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
