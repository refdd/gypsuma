"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { useDictionary } from "@/hooks/use-dictionary";
import { cn } from "@/lib/utils";

interface HeroImageProps {
  /** 1 places the visual on the right (LTR), -1 on the left (RTL). */
  side: 1 | -1;
}

const HERO_PHOTO = "/images/p09.png";

const THUMBS = [
  { src: "/images/p08.png", position: "50% 46%", scale: 1.4 },
  { src: "/images/p12.png", position: "36% 60%", scale: 1.3 },
  { src: "/images/p07.png", position: "52% 55%", scale: 1.2 },
] as const;

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Photo hero shown when WebGL is unavailable: a gypsum-niche arch holding a
 * portrait crop of the navy collection, a thin offset outline arch in clay
 * behind it, and a gallery-label strip with three circular thumbnails.
 * Pointer parallax stands in for the 3D drag-to-spin.
 *
 * Layout contract with `HeroSection`: from 960px up the arch is confined to
 * the half of the 1240px container beside the 600px text column (`left-158`
 * = 600px column + 32px padding, `max-w-310` = 1240px). Below 960px the
 * section adds bottom padding (`max-[960px]:pb-80`) and the arch stacks
 * under the copy. Change those numbers together.
 */
export function HeroImage({ side }: HeroImageProps) {
  const { t } = useDictionary();
  const reduce = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLDivElement>(null);

  // Pointer parallax, driven from the hosting <section> so this layer can
  // stay pointer-events-none and never block the CTA buttons.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 60, damping: 18, mass: 0.6 });
  const photoX = useTransform(sx, (v) => v * 14);
  const photoY = useTransform(sy, (v) => v * 10);
  const outlineX = useTransform(sx, (v) => v * -22);
  const outlineY = useTransform(sy, (v) => v * -16);
  const glowX = useTransform(sx, (v) => v * 30);
  const glowY = useTransform(sy, (v) => v * 24);

  useEffect(() => {
    if (reduce) return;
    // Touch devices are the likeliest to land here (no WebGL); a finger
    // scrolling the page must not nudge the arch.
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const section = rootRef.current?.closest("section");
    if (!section) return;

    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = section.getBoundingClientRect();
      px.set(clamp(((e.clientX - r.left) / r.width - 0.5) * 2));
      py.set(clamp(((e.clientY - r.top) / r.height - 0.5) * 2));
    };
    const onLeave = () => {
      px.set(0);
      py.set(0);
    };
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, [reduce, px, py]);

  // `initial` is identical on server and client; MotionConfig below drops the
  // transform part of every animation for reduced-motion users.
  const rise = (delay: number, y = 36) => ({
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  });

  const strip = (compact: boolean) => (
    <div
      className={cn(
        "flex items-center gap-4",
        compact
          ? "mt-4 gap-3"
          : "mt-[6.5%] @max-[300px]:flex-col @max-[300px]:items-start @max-[300px]:gap-3",
      )}
      dir={side === 1 ? "ltr" : "rtl"}
    >
      <ul className="flex shrink-0 items-center -space-x-3 rtl:space-x-reverse">
        {THUMBS.map((thumb, i) => (
          <motion.li
            key={thumb.src}
            initial={{ opacity: 0, y: 14, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.55 + i * 0.11, ease: EASE }}
            className={cn(
              "relative overflow-hidden rounded-full bg-cream-deep shadow-[0_10px_22px_-10px_rgba(36,46,82,0.45)] ring-[2.5px] ring-paper",
              compact ? "size-11" : "size-14 @max-[300px]:size-11",
            )}
            style={{ zIndex: THUMBS.length - i }}
          >
            <img
              src={thumb.src}
              alt=""
              width={700}
              height={700}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
              style={{
                objectPosition: thumb.position,
                transform: `scale(${thumb.scale})`,
              }}
            />
          </motion.li>
        ))}
      </ul>
      <motion.div
        {...rise(0.85, 10)}
        className={cn(
          "min-w-0 border-s border-clay/60 ps-4 text-start",
          !compact && "@max-[300px]:border-s-0 @max-[300px]:ps-0",
        )}
      >
        <div
          className={cn(
            "font-display leading-tight font-semibold text-pretty text-ink",
            compact ? "text-[16px]" : "text-[19px] @max-[300px]:text-[16px]",
          )}
        >
          {t.heroImageTitle}
        </div>
        <div className="mt-0.5 truncate text-[11.5px] tracking-[0.06em] text-taupe">
          {t.heroImageSub}
        </div>
      </motion.div>
    </div>
  );

  const archPhoto = (
    <div className="animate-float relative h-full w-full overflow-hidden rounded-t-full rounded-b-lg bg-cream-deep [animation-duration:6.5s] motion-reduce:animate-none">
      <img
        src={HERO_PHOTO}
        alt={t.heroImageAlt}
        width={700}
        height={700}
        fetchPriority="high"
        className="h-full w-full object-cover object-[40%_54%]"
      />
      {/* Depth: soft light at the crown, a light shadow seating the tray */}
      <div className="absolute inset-0 bg-linear-to-b from-paper/20 via-transparent via-55% to-ink/22" />
      <div className="absolute inset-0 rounded-t-full rounded-b-lg ring-1 ring-inset ring-paper/40" />
    </div>
  );

  const matClass =
    "relative aspect-[3/4.2] rounded-t-full rounded-b-xl bg-paper p-[3%] shadow-[0_40px_80px_-30px_rgba(36,46,82,0.42),0_18px_36px_-20px_rgba(36,46,82,0.28)] ring-1 ring-border-soft/60";

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className="pointer-events-none absolute inset-0 select-none"
      >
        {/* ---------- < 960px: the arch stacks under the copy ---------- */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-7 min-[960px]:hidden">
          <div className="relative w-42">
            <div className="absolute inset-x-[-40%] inset-y-[-20%] rounded-full bg-[radial-gradient(ellipse_at_50%_45%,color-mix(in_srgb,var(--color-clay)_26%,transparent),transparent_65%)] blur-2xl" />
            <div
              className={cn(
                "absolute inset-0 aspect-[3/4.2] rounded-t-full rounded-b-xl border border-clay/70",
                side === 1
                  ? "translate-x-[7%] translate-y-[-4.5%]"
                  : "translate-x-[-7%] translate-y-[-4.5%]",
              )}
            />
            <motion.div {...rise(0.1, 40)} className={matClass}>
              {archPhoto}
            </motion.div>
          </div>
          {strip(true)}
        </div>

        {/* ---------- ≥ 960px: the arch window beside the copy ---------- */}
        <div className="relative mx-auto hidden h-full w-full max-w-310 min-[960px]:block">
          <div
            className={cn(
              "@container absolute inset-y-0 flex items-center justify-center",
              side === 1 ? "left-158 right-8" : "right-158 left-8",
            )}
          >
            {/* Sized by the narrower of the free width and the section height. */}
            <div className="relative w-full max-w-[min(100%,410px,50vh)]">
              {/* Warm glow */}
              <motion.div
                style={{ x: glowX, y: glowY }}
                className="absolute inset-x-[-30%] inset-y-[-18%] rounded-full bg-[radial-gradient(ellipse_at_50%_45%,color-mix(in_srgb,var(--color-clay)_30%,transparent),color-mix(in_srgb,var(--color-clay-soft)_12%,transparent)_38%,transparent_68%)] blur-2xl"
              />

              {/* Offset outline arch */}
              <motion.div
                style={{ x: outlineX, y: outlineY }}
                className="absolute inset-0"
              >
                <motion.div
                  {...rise(0.25, 48)}
                  className={cn(
                    "aspect-[3/4.2] rounded-t-full rounded-b-xl border border-clay/70",
                    side === 1
                      ? "translate-x-[7%] translate-y-[-4.5%]"
                      : "translate-x-[-7%] translate-y-[-4.5%]",
                  )}
                />
              </motion.div>

              {/* Photo arch */}
              <motion.div style={{ x: photoX, y: photoY }} className="relative">
                <motion.div {...rise(0.1, 56)} className={matClass}>
                  {archPhoto}
                </motion.div>
              </motion.div>

              {strip(false)}
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
