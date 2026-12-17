"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n";

interface ProductLightboxProps {
  open: boolean;
  onClose: () => void;
  images: string[];
  index: number;
  onIndex: (i: number) => void;
  alt: string;
  rtl: boolean;
  t: Dictionary;
}

/** Pan offset (px from centre) and scale of the photo. */
interface View {
  s: number;
  x: number;
  y: number;
}

const FIT: View = { s: 1, x: 0, y: 0 };
const TAP_ZOOM = 2.5;
const SWIPE_MIN = 50;

/**
 * Full-screen photo viewer on the native <dialog> top layer (Esc and focus
 * trapping come with it). Wheel, pinch, double-click/tap and the +/- buttons
 * zoom toward the pointer; drag pans a zoomed photo; at fit size a sideways
 * swipe, the arrows or the arrow keys change photo.
 */
export function ProductLightbox({
  open,
  onClose,
  images,
  index,
  onIndex,
  alt,
  rtl,
  t,
}: ProductLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [view, setView] = useState<View>(FIT);
  const [gesturing, setGesturing] = useState(false);
  const [maxScale, setMaxScale] = useState(4);
  const viewRef = useRef(view);
  useLayoutEffect(() => {
    viewRef.current = view;
  }, [view]);

  const count = images.length;
  const src = images[index] ?? images[0];

  // A new photo, or reopening, always starts at fit size.
  const viewKey = `${open}:${src}`;
  const [viewFor, setViewFor] = useState(viewKey);
  if (viewFor !== viewKey) {
    setViewFor(viewKey);
    setView(FIT);
  }

  // ---- open / close --------------------------------------------------------
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // Start on Close; the first control (zoom out) is disabled at fit.
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      const root = document.documentElement;
      const prev = root.style.overflow;
      root.style.overflow = "hidden";
      return () => {
        root.style.overflow = prev;
      };
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // ---- geometry ------------------------------------------------------------
  /** Keeps the photo covering the stage when zoomed, centred when it's smaller. */
  const clampView = useCallback((v: View): View => {
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img) return v;
    const s = Math.min(maxScale, Math.max(1, v.s));
    const maxX = Math.max(0, (img.offsetWidth * s - stage.clientWidth) / 2);
    const maxY = Math.max(0, (img.offsetHeight * s - stage.clientHeight) / 2);
    return {
      s,
      x: Math.min(maxX, Math.max(-maxX, v.x)),
      y: Math.min(maxY, Math.max(-maxY, v.y)),
    };
  }, [maxScale]);

  /** Scale to `s`, keeping the point under (clientX, clientY) fixed. */
  const zoomAt = useCallback(
    (s: number, clientX?: number, clientY?: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const r = stage.getBoundingClientRect();
      const px = (clientX ?? r.left + r.width / 2) - (r.left + r.width / 2);
      const py = (clientY ?? r.top + r.height / 2) - (r.top + r.height / 2);
      setView((v) => {
        const ns = Math.min(maxScale, Math.max(1, s));
        const k = ns / v.s;
        return clampView({ s: ns, x: px - (px - v.x) * k, y: py - (py - v.y) * k });
      });
    },
    [clampView, maxScale],
  );

  const handleLoad = () => {
    const img = imgRef.current;
    if (!img || !img.offsetWidth) return;
    // Room to reach the file's real pixels, never less than a useful 2.5×.
    setMaxScale(Math.min(6, Math.max(TAP_ZOOM, img.naturalWidth / img.offsetWidth)));
  };

  // ---- navigation ----------------------------------------------------------
  const go = useCallback(
    (step: number) => {
      if (count < 2) return;
      onIndex((index + step + count) % count);
    },
    [count, index, onIndex],
  );

  const handleKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (k === "ArrowRight" || k === "ArrowLeft") {
      if (viewRef.current.s > 1) return;
      const forward = (k === "ArrowRight") !== rtl;
      go(forward ? 1 : -1);
      e.preventDefault();
    } else if (k === "+" || k === "=") {
      zoomAt(viewRef.current.s * 1.5);
    } else if (k === "-") {
      zoomAt(viewRef.current.s / 1.5);
    } else if (k === "0") {
      setView(FIT);
    }
  };

  // Wheel needs a non-passive listener to stop the page behind from scrolling.
  useEffect(() => {
    const stage = stageRef.current;
    if (!open || !stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018));
      zoomAt(viewRef.current.s * factor, e.clientX, e.clientY);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [open, zoomAt]);

  // ---- pointers: drag, pinch, swipe, double-tap ----------------------------
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    start: View;
    x: number;
    y: number;
    dist: number;
    moved: boolean;
  } | null>(null);
  const lastTap = useRef(0);

  const beginGesture = () => {
    const pts = [...pointers.current.values()];
    const mid = pts.reduce((a, p) => ({ x: a.x + p.x / pts.length, y: a.y + p.y / pts.length }), { x: 0, y: 0 });
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    gesture.current = { start: viewRef.current, x: mid.x, y: mid.y, dist, moved: gesture.current?.moved ?? false };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) gesture.current = null;
    beginGesture();
    setGesturing(true);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    const stage = stageRef.current;
    if (!g || !stage) return;
    const pts = [...pointers.current.values()];
    const mid = pts.reduce((a, p) => ({ x: a.x + p.x / pts.length, y: a.y + p.y / pts.length }), { x: 0, y: 0 });
    const dx = mid.x - g.x;
    const dy = mid.y - g.y;
    if (Math.hypot(dx, dy) > 6) g.moved = true;

    if (pts.length > 1 && g.dist > 0) {
      // Pinch: scale about the starting midpoint, and follow it as it moves.
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const r = stage.getBoundingClientRect();
      const px = g.x - (r.left + r.width / 2);
      const py = g.y - (r.top + r.height / 2);
      const s = Math.min(maxScale, Math.max(1, g.start.s * (dist / g.dist)));
      const k = s / g.start.s;
      setView(clampView({ s, x: px - (px - g.start.x) * k + dx, y: py - (py - g.start.y) * k + dy }));
      g.moved = true;
    } else if (g.start.s > 1) {
      setView(clampView({ s: g.start.s, x: g.start.x + dx, y: g.start.y + dy }));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    const g = gesture.current;
    pointers.current.delete(e.pointerId);

    if (pointers.current.size > 0) {
      // One finger lifted from a pinch: carry on panning with the other.
      beginGesture();
      return;
    }
    setGesturing(false);
    gesture.current = null;
    if (!g) return;

    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;

    // Swipe at fit size changes photo.
    if (g.start.s === 1 && viewRef.current.s === 1 && Math.abs(dx) > SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * 1.4) {
      const forward = rtl ? dx > 0 : dx < 0;
      go(forward ? 1 : -1);
      return;
    }
    if (g.moved) return;

    // A click (mouse) or double tap (touch) toggles fit and a close look.
    if (e.pointerType === "mouse") {
      if (viewRef.current.s > 1) setView(FIT);
      else zoomAt(TAP_ZOOM, e.clientX, e.clientY);
      return;
    }
    const now = e.timeStamp;
    if (now - lastTap.current < 300) {
      lastTap.current = 0;
      if (viewRef.current.s > 1) setView(FIT);
      else zoomAt(TAP_ZOOM, e.clientX, e.clientY);
    } else {
      lastTap.current = now;
    }
  };

  const onPointerCancel = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      setGesturing(false);
      gesture.current = null;
    }
  };

  const zoomed = view.s > 1.01;
  const iconFlip = rtl ? "-scale-x-100" : "";

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onKeyDown={handleKey}
      aria-label={alt}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#1b2340] p-0 text-cream backdrop:bg-[#1b2340]/80 open:flex open:flex-col"
    >
      {open && (
        <>
          {/* Top bar: position, zoom, close. */}
          <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div dir="ltr" className="min-w-0 text-[13px] tabular-nums text-cream/70" aria-live="polite">
              {count > 1 && `${index + 1} / ${count}`}
            </div>
            <div className="flex items-center gap-1.5">
              <ToolButton label={t.galleryZoomOut} disabled={!zoomed} onClick={() => zoomAt(view.s / 1.6)}>
                <path d="M6 12h12" />
              </ToolButton>
              <ToolButton label={t.galleryZoomIn} disabled={view.s >= maxScale - 0.01} onClick={() => zoomAt(view.s * 1.6)}>
                <path d="M6 12h12M12 6v12" />
              </ToolButton>
              <span className="mx-1.5 h-5 w-px bg-cream/20" aria-hidden />
              <ToolButton label={t.galleryClose} onClick={onClose} autoFocus>
                <path d="M6 6l12 12M18 6L6 18" />
              </ToolButton>
            </div>
          </div>

          {/* Stage */}
          <div
            ref={stageRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            className={cn(
              "relative flex min-h-0 flex-1 touch-none select-none items-center justify-center overflow-hidden px-3 sm:px-20",
              zoomed ? (gesturing ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in",
            )}
          >
            <img
              key={src}
              ref={imgRef}
              src={src}
              alt={`${alt} — ${index + 1}`}
              draggable={false}
              onLoad={handleLoad}
              className={cn(
                "block max-h-full max-w-full object-contain will-change-transform",
                !gesturing && "transition-transform duration-200 ease-out motion-reduce:transition-none",
              )}
              style={{ transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})` }}
            />

            {count > 1 && !zoomed && (
              <>
                <NavButton label={t.galleryPrev} onClick={() => go(-1)} className={cn("start-3 sm:start-5", iconFlip)} />
                <NavButton label={t.galleryNext} onClick={() => go(1)} className={cn("end-3 sm:end-5", rtl ? "" : "-scale-x-100")} />
              </>
            )}
          </div>

          {/* Thumbnails. Auto margins centre the strip yet keep every thumb scrollable. */}
          {count > 1 && (
            <ul className="flex shrink-0 gap-2 overflow-x-auto px-4 pb-4 pt-3">
              {images.map((img, i) => (
                <li key={img} className="shrink-0 first:ms-auto last:me-auto">
                  <button
                    type="button"
                    onClick={() => onIndex(i)}
                    aria-label={t.galleryThumb.replace("{n}", String(i + 1))}
                    aria-current={i === index}
                    className={cn(
                      "block h-14 w-14 cursor-pointer overflow-hidden rounded-[10px] transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay",
                      i === index ? "opacity-100 ring-2 ring-clay ring-offset-2 ring-offset-[#1b2340]" : "opacity-45 hover:opacity-80",
                    )}
                  >
                    <img src={img} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </dialog>
  );
}

function ToolButton({
  label,
  onClick,
  disabled,
  autoFocus,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  autoFocus?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      data-autofocus={autoFocus || undefined}
      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-cream transition-colors hover:bg-cream/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}

/** Chevron pointing toward the start edge; flipped by `className` as needed. */
function NavButton({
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
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={label}
      className={cn(
        "absolute top-1/2 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-cream/10 text-cream backdrop-blur-sm transition-colors hover:bg-cream/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay sm:flex",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </button>
  );
}
