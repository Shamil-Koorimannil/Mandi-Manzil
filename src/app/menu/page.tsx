import type { Metadata } from "next";
import { MenuCollection } from "@/components/menu/MenuCollection";
import { generatePageMetadata } from "@/lib/metadata";

export const metadata: Metadata = generatePageMetadata({
  title: "The Menu - Authentic Wood-Fired Mandi",
  description: "Explore Mandi Manzil's wood-fired Chicken, Mutton, Beef and Alfaham Mandi with unlimited dine-in rice refills.",
  path: "/menu",
  image: "/images/dishes/mutton half with rice.png",
});

export default function MenuPage() {
  return (
    <div className="pt-20 bg-[#f1ebe2]">
      <MenuCollection />
    </div>
  );
}
