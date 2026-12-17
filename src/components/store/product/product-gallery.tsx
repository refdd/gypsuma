"use client";

import { useEffect, useState } from "react";
import { useDictionary } from "@/hooks/use-dictionary";
import { cn } from "@/lib/utils";
import { ProductLightbox } from "./product-lightbox";
import { ProductZoomImage } from "./product-zoom-image";

interface ProductGalleryProps {
  /** Main catalog photo — always first. */
  img: string;
  /** Extra photos shown after the main one. */
  gallery: string[];
  alt: string;
  /** Rendered over the active image (the product badge). */
  children?: React.ReactNode;
}

/** The stage follows the main photo's shape, within these bounds (w / h). */
const MIN_ASPECT = 4 / 5;
const MAX_ASPECT = 3 / 2;

/**
 * Product photos: a stage that shows the whole photo (hover to magnify,
 * click for full screen), arrows and swipe between photos, and a thumbnail
 * strip. The main photo is always first.
 */
export function ProductGallery({
  img,
  gallery,
  alt,
  children,
}: ProductGalleryProps) {
  const { t, dir } = useDictionary();
  const rtl = dir === "rtl";
  // De-duplicate in case the main photo also appears in the gallery list.
  const images = [img, ...gallery.filter((src) => src && src !== img)];
  const count = images.length;
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [aspect, setAspect] = useState(1);
  const current = images[active] ?? img;

  // Size the stage to the main photo once, so switching photos never makes
  // the page jump; other shapes sit inside it on the mat.
  useEffect(() => {
    const probe = new Image();
    probe.onload = () => {
      if (!probe.naturalWidth || !probe.naturalHeight) return;
      const ratio = probe.naturalWidth / probe.naturalHeight;
      setAspect(Math.min(MAX_ASPECT, Math.max(MIN_ASPECT, ratio)));
    };
    probe.src = img;
    return () => {
      probe.onload = null;
    };
  }, [img]);

  const go = (step: number) => setActive((i) => (i + step + count) % count);

  return (
    <div className="min-w-0">
      <ProductZoomImage
        key={current}
        src={current}
        alt={alt}
        aspect={aspect}
        rtl={rtl}
        openLabel={t.galleryOpen}
        onOpen={() => setOpen(true)}
        onSwipe={count > 1 ? go : undefined}
      >
        {children}
        {count > 1 && (
          <>
            <StageArrow
              label={t.galleryPrev}
              onClick={() => go(-1)}
              className={cn("start-3", rtl && "-scale-x-100")}
            />
            <StageArrow
              label={t.galleryNext}
              onClick={() => go(1)}
              className={cn("end-3", !rtl && "-scale-x-100")}
            />
          </>
        )}
      </ProductZoomImage>

      {count > 1 && (
        <ul className="-mx-1 mt-3 flex gap-2.5 overflow-x-auto p-1">
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={t.galleryThumb.replace("{n}", String(i + 1))}
                aria-current={i === active}
                className={cn(
                  "block h-[72px] w-[72px] cursor-pointer overflow-hidden rounded-[14px] bg-linen transition-[opacity,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                  i === active
                    ? "ring-2 ring-ink ring-offset-2 ring-offset-cream"
                    : "opacity-60 hover:opacity-100",
                )}
              >
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  className="block h-full w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <ProductLightbox
        open={open}
        onClose={() => setOpen(false)}
        images={images}
        index={active}
        onIndex={setActive}
        alt={alt}
        rtl={rtl}
        t={t}
      />
    </div>
  );
}

/** Chevron pointing toward the start edge; flip it with `className`. */
function StageArrow({
  label,
  onClick,
  className,
}: {
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-paper/85 text-ink shadow-[0_6px_18px_-8px_rgba(36,46,82,0.5)] backdrop-blur-sm transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[18px] w-[18px]"
        aria-hidden="true"
      >
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </button>
  );
}
