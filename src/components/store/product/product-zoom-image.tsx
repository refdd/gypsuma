"use client";

import { useRef, useState } from "react";

interface ProductZoomImageProps {
  src: string;
  alt: string;
  /** Rendered over the image (the product badge). */
  children?: React.ReactNode;
  /** How much the panel magnifies the photo. */
  zoom?: number;
}

/** Cursor position over the image, as a 0–1 fraction of its box. */
interface Spot {
  x: number;
  y: number;
}

const LENS_FRACTION = 0.42;

/**
 * Amazon-style hover zoom. On a fine pointer (mouse/trackpad), hovering shows
 * a lens over the photo and a magnified panel beside it. Touch and
 * coarse-pointer devices get the plain image, since the panel has nowhere to
 * go and pinch-to-zoom already works there.
 */
export function ProductZoomImage({
  src,
  alt,
  children,
  zoom = 2.6,
}: ProductZoomImageProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<Spot | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only a real pointer gets the zoom; a finger would sit under the lens.
    if (e.pointerType !== "mouse") return;
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      setSpot(null);
      return;
    }
    setSpot({ x, y });
  };

  // Keep the lens fully inside the photo, and point the panel at its centre.
  const half = LENS_FRACTION / 2;
  const clamp = (v: number) => Math.min(1 - half, Math.max(half, v));
  const lensX = spot ? clamp(spot.x) : 0.5;
  const lensY = spot ? clamp(spot.y) : 0.5;

  return (
    // `isolate` + the clip below keep the zoom panel from ever widening the
    // page: it is drawn inside this column's own stacking context.
    <div className="relative isolate">
      <div
        ref={frameRef}
        onPointerMove={handleMove}
        onPointerLeave={() => setSpot(null)}
        className="relative overflow-hidden rounded-[28px] bg-linen"
      >
        <img
          src={src}
          alt={alt}
          className="block aspect-square w-full object-cover"
        />

        {/* Lens: shows which part of the photo the panel is magnifying. */}
        {spot && (
          <div
            aria-hidden
            className="pointer-events-none absolute rounded-2xl border border-paper/70 bg-paper/20 shadow-[0_0_0_9999px_rgba(36,46,82,0.18)] backdrop-blur-[1px]"
            style={{
              width: `${LENS_FRACTION * 100}%`,
              height: `${LENS_FRACTION * 100}%`,
              left: `${(lensX - half) * 100}%`,
              top: `${(lensY - half) * 100}%`,
            }}
          />
        )}

        {children}

        {/* Hint, hidden once the pointer is over the image. */}
        <div
          className={`pointer-events-none absolute bottom-4 end-4 hidden items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1.5 text-[11.5px] text-cream transition-opacity duration-200 min-[860px]:flex ${
            spot ? "opacity-0" : "opacity-100"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <line x1="15.5" y1="15.5" x2="20.5" y2="20.5" />
            <line x1="10.5" y1="7.8" x2="10.5" y2="13.2" />
            <line x1="7.8" y1="10.5" x2="13.2" y2="10.5" />
          </svg>
        </div>
      </div>

      {/* Magnified panel — overlays the column next to the photo. Its width is
          capped to the space actually left beside the image, so it can never
          reach past the viewport and widen the page. */}
      {spot && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 start-[calc(100%+27px)] z-30 hidden w-[min(560px,46vw)] max-w-[calc(100vw-100%-54px)] overflow-hidden rounded-[28px] border border-line bg-paper shadow-[0_28px_70px_-30px_rgba(36,46,82,0.45)] min-[860px]:block"
        >
          {/* Opaque layer under the zoom so page text can't show through. */}
          <div className="absolute inset-0 bg-linen" />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${src})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${zoom * 100}% ${zoom * 100}%`,
              backgroundPosition: `${lensX * 100}% ${lensY * 100}%`,
            }}
          />
        </div>
      )}
    </div>
  );
}
