"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { useDictionary } from "@/hooks/use-dictionary";
import { useWebGLSupport } from "@/hooks/use-webgl-support";
import { cn } from "@/lib/utils";
import { HeroImage } from "./hero-image";

const Hero3D = dynamic(() => import("./hero-3d").then((mod) => mod.Hero3D), {
  ssr: false,
});

export function HeroSection() {
  const { lang, t } = useDictionary();
  const webgl = useWebGLSupport();
  const side: 1 | -1 = lang === "ar" ? -1 : 1;
  // null while hydrating, then the interactive set or the photo fallback.
  const visual = webgl === null ? null : webgl ? "3d" : "image";

  return (
    <section
      className={cn(
        "relative flex min-h-[max(660px,92vh)] items-center overflow-hidden bg-linear-to-b from-cream-soft via-cream via-55% to-cream-deep",
        // Below 960px the photo hero stacks under the copy (see HeroImage).
        visual === "image" && "max-[960px]:pb-80",
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_38%,rgba(213,173,88,0.16),transparent_55%)]" />
      {visual === "3d" && <Hero3D side={side} />}
      {visual === "image" && <HeroImage side={side} />}

      <div className="pointer-events-none relative z-2 mx-auto w-full max-w-[1240px] px-8 py-15">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="pointer-events-auto max-w-[600px]"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-border-soft bg-paper/60 px-4.5 py-2 text-xs uppercase tracking-[0.22em] text-[#5B6688]">
            {t.heroKicker}
          </div>
          <h1 className="mt-6.5 text-balance font-display text-[clamp(46px,6.6vw,88px)] font-semibold leading-[1.04] text-ink">
            {t.heroTitle}
          </h1>
          <p className="mt-5.5 max-w-[480px] text-pretty text-[17.5px] leading-[1.7] text-coffee">
            {t.heroSub}
          </p>
          <div className="mt-8.5 flex flex-wrap gap-3.5">
            <Link
              href="/shop"
              className={cn(
                buttonVariants({ variant: "primary", size: "xl" }),
                "hover:-translate-y-0.5",
              )}
            >
              {t.heroCta}
            </Link>
            <Link
              href="/about"
              className={buttonVariants({ variant: "outline", size: "xl" })}
            >
              {t.heroCta2}
            </Link>
          </div>
          <div className="mt-12 flex max-w-[480px] border-t border-[#D4CAB5]">
            {t.heroStats.map((stat) => (
              <div key={stat.label} className="flex-1 px-1.5 pt-4.5">
                <div className="font-display text-[26px] font-semibold">
                  {stat.n}
                </div>
                <div className="mt-0.5 text-[12.5px] tracking-[0.04em] text-stone">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {visual === "3d" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-5.5 z-2 flex justify-center">
          <div className="flex animate-float items-center gap-[9px] text-[12.5px] uppercase tracking-[0.14em] text-[#5B6688]">
            <span className="inline-block h-px w-6.5 bg-khaki" />
            <span>{t.heroDrag}</span>
            <span className="inline-block h-px w-6.5 bg-khaki" />
          </div>
        </div>
      )}
    </section>
  );
}

export function Marquee() {
  const { t } = useDictionary();
  const text = t.marquee.join("   ·   ") + "   ·   ";

  return <></>;
}
