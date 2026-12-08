"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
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

/**
 * Product images: the active photo with hover zoom, plus a thumbnail strip
 * when there is more than one. The main photo is always the first thumbnail.
 */
export function ProductGallery({
  img,
  gallery,
  alt,
  children,
}: ProductGalleryProps) {
  // De-duplicate in case the main photo also appears in the gallery list.
  const images = [img, ...gallery.filter((src) => src && src !== img)];
  const [active, setActive] = useState(0);
  const current = images[active] ?? img;

  return (
    <div>
      <ProductZoomImage
        // Remount on change so the zoom panel never shows a stale photo.
        key={current}
        src={current}
        alt={alt}
      >
        {children}
      </ProductZoomImage>

      {images.length > 1 && (
        <ul className="mt-3.5 flex flex-wrap gap-2.5">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`${alt} — photo ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "block h-[68px] w-[68px] cursor-pointer overflow-hidden rounded-[14px] border-2 bg-linen transition-colors",
                  i === active
                    ? "border-ink"
                    : "border-transparent hover:border-khaki",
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
    </div>
  );
}
