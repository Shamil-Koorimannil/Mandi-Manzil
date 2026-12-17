"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GALLERY_ITEMS } from "@/data/gallery";
import styles from "./Gallery.module.css";

/** How far each column drifts while the gallery scrolls past, in px. Uneven speeds give the grid depth. */
const COLUMN_DRIFT = [-40, 90, -10];
const PHOTO_NAME = "gallery-photo";
/** Longest wait for the full-size photo before the grow animation starts anyway. */
const PHOTO_WAIT_MS = 450;

const clearNames = () =>
  document.querySelectorAll<HTMLElement>("[data-gallery-index] img").forEach((img) => { img.style.viewTransitionName = ""; });

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => { finished: Promise<void> };
};

function GalleryTile({ item, index, open }: {
  item: (typeof GALLERY_ITEMS)[number];
  index: number;
  open: (index: number, tile: HTMLElement) => void;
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
    }, { rootMargin: "300px 0px" });
    observer.observe(tile.current);
    return () => observer.disconnect();
  }, []);

  return (
    <button ref={tile} type="button" className={styles.tile} data-gallery-index={index}
      onClick={(event) => open(index, event.currentTarget)} aria-label={item.caption}>
      {visible && <Image src={item.src} alt={item.alt} fill loading="lazy"
        sizes="(max-width: 767px) 50vw, 33vw" />}
    </button>
  );
}

export function GalleryClient() {
  const grid = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [columns, setColumns] = useState(3);
  /** The tile's already-loaded photo, shown in the viewer until the full-size one arrives. */
  const [preview, setPreview] = useState<string | null>(null);
  const active = selected === null ? null : GALLERY_ITEMS[selected];

  // Two columns on phones, three elsewhere.
  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 767px)");
    const update = () => setColumns(narrow.matches ? 2 : 3);
    update();
    narrow.addEventListener("change", update);
    return () => narrow.removeEventListener("change", update);
  }, []);

  // Columns drift at different speeds as the page scrolls.
  useEffect(() => {
    const root = grid.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      root.querySelectorAll<HTMLElement>("[data-gallery-column]").forEach((column, index) => {
        const drift = COLUMN_DRIFT[index % COLUMN_DRIFT.length] * (columns === 2 ? .6 : 1);
        gsap.fromTo(column, { y: -drift / 2 }, {
          y: drift / 2,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: .6 },
        });
      });
    });
    return () => media.revert();
  }, [columns]);

  useEffect(() => {
    if (dialog.current && active && !dialog.current.open) dialog.current.showModal();
  }, [active]);

  const tileImage = (index: number) =>
    grid.current?.querySelector<HTMLElement>(`[data-gallery-index="${index}"] img`) ?? null;

  /** Grow the photo out of its tile into the viewer (View Transitions), or just open it where unsupported. */
  function open(index: number) {
    const doc = document as ViewTransitionDocument;
    const image = tileImage(index);
    setPreview((image as HTMLImageElement | null)?.currentSrc || null);
    if (!doc.startViewTransition || !image || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSelected(index);
      return;
    }
    clearNames();
    image.style.viewTransitionName = PHOTO_NAME;
    doc.startViewTransition(async () => {
      image.style.viewTransitionName = "";
      flushSync(() => setSelected(index));
      if (!dialog.current?.open) dialog.current?.showModal();
      // Give the full-size photo a moment to arrive so the viewer does not grow in empty.
      const photo = dialog.current?.querySelector("img");
      if (photo && !photo.complete) {
        await Promise.race([
          new Promise((done) => photo.addEventListener("load", done, { once: true })),
          new Promise((done) => setTimeout(done, PHOTO_WAIT_MS)),
        ]);
      }
    });
  }

  /** Shrink the photo back into its tile. */
  function close() {
    const doc = document as ViewTransitionDocument;
    const index = selected;
    const image = index === null ? null : tileImage(index);
    const box = image?.getBoundingClientRect();
    const onScreen = box && box.bottom > 0 && box.top < window.innerHeight;
    if (!doc.startViewTransition || !image || !onScreen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.current?.close();
      return;
    }
    clearNames();
    const transition = doc.startViewTransition(() => {
      flushSync(() => dialog.current?.close());
      image.style.viewTransitionName = PHOTO_NAME;
    });
    transition.finished.finally(() => { image.style.viewTransitionName = ""; });
  }

  function step(offset: number) {
    setPreview(null);
    setSelected((index) => index === null ? null :
      (index + offset + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
  }

  const columnItems = Array.from({ length: columns }, (_, column) =>
    GALLERY_ITEMS.map((item, index) => ({ item, index })).filter(({ index }) => index % columns === column));

  return (
    <>
      <div ref={grid} className={styles.grid} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {columnItems.map((items, column) => (
          <div key={column} className={styles.column} data-gallery-column>
            {items.map(({ item, index }) => (
              <GalleryTile key={item.id} item={item} index={index} open={open} />
            ))}
          </div>
        ))}
      </div>
      <dialog ref={dialog} className={styles.dialog} aria-label="Gallery photograph"
        onClose={() => setSelected(null)}
        onCancel={(event) => { event.preventDefault(); close(); }}
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}>
        <button className={styles.close} type="button" aria-label="Close gallery image" onClick={close}><X /></button>
        <button className={styles.previous} type="button" aria-label="Previous image" onClick={() => step(-1)}><ChevronLeft /></button>
        {active && (
          <figure key={active.id} className={styles.slide}>
            <div><Image src={active.src} alt={active.alt} width={1200} height={1200} sizes="(max-width: 767px) 90vw, 66vw" loading="eager" className={styles.slidePhoto}
              style={preview ? { backgroundImage: `url(${preview})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined} /></div>
          </figure>
        )}
        <button className={styles.next} type="button" aria-label="Next image" onClick={() => step(1)}><ChevronRight /></button>
      </dialog>
    </>
  );
}
