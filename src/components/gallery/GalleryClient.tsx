"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { GALLERY_ITEMS } from "@/data/gallery";
import styles from "./Gallery.module.css";

function GalleryTile({ item, open }: {
  item: (typeof GALLERY_ITEMS)[number];
  open: () => void;
}) {
  const tile = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!tile.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(tile.current);
    return () => observer.disconnect();
  }, []);

  return (
    <button ref={tile} type="button" className={styles.tile} onClick={open}
      aria-label={item.caption}>
      {visible && <Image src={item.src} alt={item.alt} fill loading="lazy"
        sizes="(max-width: 767px) 50vw, 33vw" />}
    </button>
  );
}

export function GalleryClient() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const active = selected === null ? null : GALLERY_ITEMS[selected];

  useEffect(() => {
    if (dialog.current && active && !dialog.current.open) dialog.current.showModal();
  }, [active]);

  function step(offset: number) {
    setSelected((index) => index === null ? null :
      (index + offset + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
  }

  return (
    <>
      <div className={styles.grid}>
        {GALLERY_ITEMS.map((item, index) => (
          <GalleryTile key={item.id} item={item} open={() => setSelected(index)} />
        ))}
      </div>
      <dialog ref={dialog} className={styles.dialog} aria-label="Gallery photograph"
        onClose={() => setSelected(null)} onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}>
        <button className={styles.close} type="button" aria-label="Close gallery image" onClick={() => dialog.current?.close()}><X /></button>
        <button className={styles.previous} type="button" aria-label="Previous image" onClick={() => step(-1)}><ChevronLeft /></button>
        {active && (
          <figure key={active.id} className={styles.slide}>
            <div><Image src={active.src} alt={active.alt} fill sizes="90vw" loading="eager" /></div>
          </figure>
        )}
        <button className={styles.next} type="button" aria-label="Next image" onClick={() => step(1)}><ChevronRight /></button>
      </dialog>
    </>
  );
}
