"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface ProductZoomImageProps {
  src: string;
  alt: string;
  /** Width / height of the stage, so every photo of the product shares it. */
  aspect: number;
  /** Opens the full-screen viewer. */
  onOpen: () => void;
  /** Swipe on touch: -1 = previous photo, 1 = next. Omit for a single photo. */
  onSwipe?: (step: -1 | 1) => void;
  rtl: boolean;
  openLabel: string;
  /** Rendered over the stage, outside the zoomed layer (badge, arrows). */
  children?: React.ReactNode;
}

/** Cursor position over the photo, as a 0–1 fraction of its own box. */
interface Spot {
  x: number;
  y: number;
}

const SWIPE_MIN = 40;

/**
 * The product photo, always shown whole on a linen mat — never cropped.
 * A mouse hover magnifies it in place, centred on the cursor and capped at
 * the file's real resolution so the zoom stays sharp. Click (or tap, or
 * Enter) opens the full-screen viewer; on touch, a sideways swipe changes
 * the photo.
 */
export function ProductZoomImage({
  src,
  alt,
  aspect,
  onOpen,
  onSwipe,
  rtl,
  openLabel,
  children,
}: ProductZoomImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [zoom, setZoom] = useState(2.2);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const handleMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const img = imgRef.current;
    if (!img || !img.offsetWidth) return;
    // offsetLeft/Top are layout positions inside the button, unaffected by
    // the zoom transform, so the origin never drifts while magnified.
    const box = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    setSpot({
      x: clamp((e.clientX - box.left - img.offsetLeft) / img.offsetWidth),
      y: clamp((e.clientY - box.top - img.offsetTop) / img.offsetHeight),
    });
  };

  const handleLoad = () => {
    const img = imgRef.current;
    if (!img || !img.offsetWidth) return;
    // Magnify up to the photo's real pixels, but always enough to be useful.
    const native = img.naturalWidth / img.offsetWidth;
    setZoom(Math.min(3, Math.max(1.8, native)));
  };

  const handleDown = (e: React.PointerEvent) => {
    swiped.current = false;
    if (e.pointerType === "mouse" || !onSwipe) return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };

  const handleUp = (e: React.PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start || !onSwipe) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    swiped.current = true;
    // Swiping toward the reading direction's start brings the next photo.
    const forward = rtl ? dx > 0 : dx < 0;
    onSwipe(forward ? 1 : -1);
  };

  return (
    <div
      className="relative isolate overflow-hidden rounded-[28px] bg-linen"
      style={{ aspectRatio: aspect }}
    >
      <button
        type="button"
        aria-label={`${openLabel}: ${alt}`}
        onClick={() => {
          if (swiped.current) return;
          onOpen();
        }}
        onPointerDown={handleDown}
        onPointerUp={handleUp}
        onPointerCancel={() => (swipe.current = null)}
        onPointerMove={handleMove}
        onPointerLeave={() => setSpot(null)}
        className="absolute inset-0 flex cursor-zoom-in touch-pan-y items-center justify-center p-[5.5%] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink"
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          draggable={false}
          onLoad={handleLoad}
          className={cn(
            "block max-h-full max-w-full select-none rounded-[3px] object-contain",
            "shadow-[0_1px_2px_rgba(36,46,82,0.12),0_18px_40px_-18px_rgba(36,46,82,0.45)]",
            "transition-transform duration-300 ease-out motion-reduce:transition-none",
          )}
          style={{
            transform: spot ? `scale(${zoom})` : undefined,
            transformOrigin: spot
              ? `${spot.x * 100}% ${spot.y * 100}%`
              : "50% 50%",
          }}
        />
      </button>

      {children}

      {/* Real button to the full-screen viewer; fades while magnifying. */}
      <button
        type="button"
        onClick={onOpen}
        aria-label={openLabel}
        className={cn(
          "absolute bottom-4 end-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-paper/90 text-ink shadow-[0_6px_18px_-8px_rgba(36,46,82,0.5)] backdrop-blur-sm transition-opacity duration-200 hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
          spot && "opacity-0",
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
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
        </svg>
      </button>
    </div>
  );
}
