"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { useDictionary } from "@/hooks/use-dictionary";
import { useHeroSlides } from "@/hooks/use-products";
import type { HeroSlide, ProductLine } from "@/lib/types";
import { cn } from "@/lib/utils";
import { HeroSection } from "./hero-section";

const AUTOPLAY_MS = 6500;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Where a slide's button goes: its category, its custom link, or the shop. */
function slideHref(slide: HeroSlide): string {
  if (slide.category) return `/shop?cat=${encodeURIComponent(slide.category.id)}`;
  return slide.href || "/shop";
}

/** The craft a slide shows — decides the arch (gypsum) or frame (frames) mat. */
function slideLine(slide: HeroSlide): ProductLine {
  if (slide.category) return slide.category.line;
  return /[?&]line=frames\b/.test(slide.href) ? "frames" : "cast";
}

/**
 * Homepage hero: an admin-managed slider of gypsum and frames collections.
 * Falls back to the original static hero when no slide is active.
 */
export function HeroSlider() {
  const slides = useHeroSlides();
  if (slides.length === 0) return <HeroSection />;
  return <Slider slides={slides} />;
}

function Slider({ slides }: { slides: HeroSlide[] }) {
  const { lang, t } = useDictionary();
  const reduce = useReducedMotion() ?? false;
  const rtl = lang === "ar";
  const count = slides.length;

  const [index, setIndex] = useState(0);
  // +1 when moving forward, -1 backward — drives the slide-in direction.
  const [dir, setDir] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // The list can shrink after an SWR refresh.
  const active = Math.min(index, count - 1);
  const slide = slides[active];
  const line = slideLine(slide);

  const go = useCallback(
    (next: number, direction: 1 | -1) => {
      setDir(direction);
      setIndex(((next % count) + count) % count);
    },
    [count],
  );
  const next = useCallback(() => go(active + 1, 1), [go, active]);
  const prev = useCallback(() => go(active - 1, -1), [go, active]);

  // Autoplay — off for reduced motion, a single slide, or while paused.
  useEffect(() => {
    if (reduce || paused || count < 2) return;
    const id = window.setTimeout(next, AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [reduce, paused, count, next, active]);

  // Pause while the tab is hidden so it doesn't race through slides.
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Warm the cache for the upcoming photo.
  useEffect(() => {
    if (count < 2) return;
    const img = new window.Image();
    img.src = slides[(active + 1) % count].img;
  }, [active, count, slides]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    // "Forward" is to the right in English, to the left in Arabic.
    const forward = (e.key === "ArrowRight") !== rtl;
    if (forward) next();
    else prev();
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const swipe = info.offset.x + info.velocity.x * 0.2;
    if (Math.abs(swipe) < 60) return;
    // Swiping toward the start edge advances, in either direction.
    const forward = rtl ? swipe > 0 : swipe < 0;
    if (forward) next();
    else prev();
  };

  // Horizontal travel, mirrored for RTL so slides enter from the reading end.
  const shift = (d: number) => (rtl ? -d : d) * 40;
  const href = slideHref(slide);
  const external = /^https?:\/\//i.test(href);
  const ctaLabel = slide.cta[lang] || t.heroSlideCta;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        aria-roledescription="carousel"
        aria-label={t.heroKicker}
        onKeyDown={onKeyDown}
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => {
          if (!sectionRef.current?.contains(e.relatedTarget as Node)) {
            setPaused(false);
          }
        }}
        className="relative overflow-hidden bg-linear-to-b from-cream-soft via-cream via-55% to-cream-deep"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_38%,rgba(213,173,88,0.16),transparent_55%)] rtl:bg-[radial-gradient(ellipse_at_28%_38%,rgba(213,173,88,0.16),transparent_55%)]" />

        <div className="relative mx-auto grid min-h-[clamp(640px,88vh,920px)] w-full max-w-[1240px] items-center gap-10 px-8 pb-16 pt-12 min-[960px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] min-[960px]:gap-14 min-[960px]:py-15">
          {/* ---------- Copy ---------- */}
          <div className="order-2 min-[960px]:order-1">
            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-[#5B6688]">
              <span className="inline-flex items-center gap-2.5 rounded-full border border-border-soft bg-paper/60 px-4.5 py-2">
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    line === "frames" ? "bg-ink" : "bg-clay",
                  )}
                />
                {slide.category?.name[lang] ?? t.lines[line].label}
              </span>
              <span dir="ltr" className="font-display text-[13px] tracking-[0.12em] text-taupe tabular-nums">
                {pad(active + 1)} / {pad(count)}
              </span>
            </div>

            <div
              aria-live={paused ? "polite" : "off"}
              className="grid min-h-[clamp(210px,26vw,300px)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${active + 1} / ${count}`}
                  initial={{ opacity: 0, x: shift(dir) }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: shift(-dir) }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="max-w-[580px]"
                >
                  <h1 className="mt-6.5 text-balance font-display text-[clamp(40px,5.8vw,78px)] font-semibold leading-[1.05] text-ink">
                    {slide.title[lang]}
                  </h1>
                  {slide.desc[lang] && (
                    <p className="mt-5 max-w-[480px] text-pretty text-[17px] leading-[1.7] text-coffee">
                      {slide.desc[lang]}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-7 flex flex-wrap gap-3.5">
              {external ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener"
                  className={cn(
                    buttonVariants({ variant: "primary", size: "xl" }),
                    "hover:-translate-y-0.5",
                  )}
                >
                  {ctaLabel}
                </a>
              ) : (
                <Link
                  href={href}
                  className={cn(
                    buttonVariants({ variant: "primary", size: "xl" }),
                    "hover:-translate-y-0.5",
                  )}
                >
                  {ctaLabel}
                </Link>
              )}
              <Link
                href="/about"
                className={buttonVariants({ variant: "outline", size: "xl" })}
              >
                {t.heroCta2}
              </Link>
            </div>

            {/* Controls: progress pills + arrows */}
            {count > 1 && (
              <div className="mt-10 flex items-center gap-5">
                <div className="flex items-center gap-2">
                  {slides.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => go(i, i >= active ? 1 : -1)}
                      aria-label={t.heroGoTo.replace("{n}", String(i + 1))}
                      aria-current={i === active}
                      className="group relative h-6 cursor-pointer"
                    >
                      <span
                        className={cn(
                          "relative block h-[3px] overflow-hidden rounded-full bg-line-warm transition-all duration-500",
                          i === active ? "w-14" : "w-6 group-hover:bg-khaki",
                        )}
                      >
                        {i === active && (
                          <motion.span
                            key={`${s.id}-${paused || reduce}`}
                            className="absolute inset-y-0 start-0 bg-ink"
                            initial={{ width: paused || reduce ? "100%" : "0%" }}
                            animate={{ width: "100%" }}
                            transition={{
                              duration: paused || reduce ? 0 : AUTOPLAY_MS / 1000,
                              ease: "linear",
                            }}
                          />
                        )}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="ms-auto flex gap-2 min-[960px]:ms-0">
                  <ArrowButton label={t.heroPrev} onClick={prev} back />
                  <ArrowButton label={t.heroNext} onClick={next} />
                </div>
              </div>
            )}
          </div>

          {/* ---------- Visual ---------- */}
          <motion.div
            className="relative order-1 flex touch-pan-y items-center justify-center select-none min-[960px]:order-2"
            drag={count > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.12}
            onDragEnd={onDragEnd}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, x: shift(dir) * 1.5, scale: 0.97 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: shift(-dir) * 1.5, scale: 0.97 }}
                transition={{ duration: 0.75, ease: EASE }}
                className="w-full"
              >
                {line === "frames" ? (
                  <FrameMat slide={slide} priority={active === 0} lang={lang} />
                ) : (
                  <ArchMat slide={slide} priority={active === 0} lang={lang} rtl={rtl} />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}

interface MatProps {
  slide: HeroSlide;
  /** The first slide is the LCP image — load it eagerly. */
  priority: boolean;
  lang: "en" | "ar";
}

/** Gypsum slides: the studio's arch niche with an offset clay outline. */
function ArchMat({ slide, priority, lang, rtl }: MatProps & { rtl: boolean }) {
  return (
    <div className="relative mx-auto w-[min(78vw,380px)] min-[960px]:w-[min(100%,410px,52vh)]">
      <div className="absolute inset-x-[-30%] inset-y-[-18%] rounded-full bg-[radial-gradient(ellipse_at_50%_45%,color-mix(in_srgb,var(--color-clay)_30%,transparent),transparent_68%)] blur-2xl" />
      <div
        className={cn(
          "absolute inset-0 rounded-t-full rounded-b-xl border border-clay/70",
          rtl ? "-translate-x-[7%]" : "translate-x-[7%]",
          "-translate-y-[4.5%]",
        )}
      />
      <div className="relative aspect-[3/4.2] rounded-t-full rounded-b-xl bg-paper p-[3%] shadow-[0_40px_80px_-30px_rgba(36,46,82,0.42),0_18px_36px_-20px_rgba(36,46,82,0.28)] ring-1 ring-border-soft/60">
        <div className="relative h-full w-full overflow-hidden rounded-t-full rounded-b-lg bg-cream-deep">
          <img
            src={slide.img}
            alt={slide.title[lang]}
            width={700}
            height={980}
            draggable={false}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-b from-paper/20 via-transparent via-55% to-ink/20" />
        </div>
      </div>
    </div>
  );
}

/**
 * Frames slides: the photo hung as a gallery piece — a dark moulding, an
 * ivory mat, a soft wall shadow and a small brass hook above.
 */
function FrameMat({ slide, priority, lang }: MatProps) {
  return (
    <div className="relative mx-auto w-[min(88vw,560px)] min-[960px]:w-full">
      <div className="absolute inset-x-[-14%] inset-y-[-20%] rounded-full bg-[radial-gradient(ellipse_at_50%_50%,color-mix(in_srgb,var(--color-clay)_24%,transparent),transparent_66%)] blur-2xl" />
      {/* Hook and wire */}
      <div className="absolute start-1/2 top-0 -translate-x-1/2 -translate-y-[38px] rtl:translate-x-1/2">
        <div className="mx-auto size-2.5 rounded-full bg-clay-deep shadow-[0_1px_2px_rgba(0,0,0,0.3)]" />
        <svg
          viewBox="0 0 160 36"
          className="-mt-[3px] block h-9 w-40"
          aria-hidden="true"
        >
          <path
            d="M80 2 L4 34 M80 2 L156 34"
            stroke="var(--color-khaki)"
            strokeWidth="1.2"
            fill="none"
          />
        </svg>
      </div>
      <div className="relative rotate-[-0.6deg] rounded-[6px] bg-[#2a2622] p-[2.4%] shadow-[0_46px_80px_-34px_rgba(36,30,22,0.55),0_20px_36px_-22px_rgba(36,30,22,0.4)] ring-1 ring-black/30">
        <div className="rounded-[2px] bg-paper p-[5.5%] shadow-[inset_0_2px_6px_rgba(0,0,0,0.18)]">
          <div className="relative aspect-[16/10] overflow-hidden bg-cream-deep ring-1 ring-black/10">
            <img
              src={slide.img}
              alt={slide.title[lang]}
              width={1344}
              height={840}
              draggable={false}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ArrowButton({
  label,
  onClick,
  back = false,
}: {
  label: string;
  onClick: () => void;
  back?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-khaki text-ink transition-colors hover:bg-ink hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("size-4.5", back !== false && "rotate-180", "rtl:-scale-x-100")}
        aria-hidden="true"
      >
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </button>
  );
}
