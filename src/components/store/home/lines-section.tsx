"use client";

import Link from "next/link";
import { FadeIn } from "@/components/store/fade-in";
import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";
import { PRODUCT_LINES, type ProductLine } from "@/lib/types";
import { cn } from "@/lib/utils";

const LINE_IMAGES: Record<ProductLine, string> = {
  cast: "/images/p08.png",
  frames: "/images/frame-01.webp",
};

/**
 * "Two crafts, one studio": a gypsum panel cut as the brand's arch and a
 * frames panel set in a moulding, each opening the shop on its line.
 */
export function LinesSection() {
  const { t } = useDictionary();

  return (
    <section className="mx-auto max-w-[1240px] px-6 py-[70px]">
      <FadeIn className="mx-auto max-w-[640px] text-center">
        <Kicker>{t.linesKicker}</Kicker>
        <h2 className="mt-3.5 text-balance font-display text-[clamp(32px,4vw,48px)] font-semibold leading-[1.12]">
          {t.linesTitle}
        </h2>
        <p className="mt-4 text-pretty leading-[1.75] text-coffee">
          {t.linesSub}
        </p>
      </FadeIn>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {PRODUCT_LINES.map((line, i) => {
          const copy = t.lines[line];
          const frames = line === "frames";
          return (
            <FadeIn key={line} delay={i * 0.1}>
              <Link
                href={`/shop?line=${line}`}
                className="group flex h-full flex-col rounded-[30px] border border-line-soft bg-paper/70 p-6 transition-shadow duration-500 hover:shadow-[0_30px_60px_-34px_rgba(36,46,82,0.4)] sm:p-8"
              >
                <div className="flex h-[300px] items-center justify-center rounded-[22px] bg-linear-to-b from-cream-soft to-cream-deep px-6 sm:h-[340px]">
                  {frames ? (
                    <div className="w-full max-w-[380px] rounded-[4px] bg-[#2a2622] p-[2.4%] shadow-[0_28px_50px_-26px_rgba(36,30,22,0.6)] transition-transform duration-600 group-hover:-translate-y-1.5">
                      <div className="bg-paper p-[5%]">
                        <img
                          src={LINE_IMAGES.frames}
                          alt={copy.title}
                          loading="lazy"
                          className="block aspect-[16/10] w-full object-cover"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="h-[86%] aspect-[3/4] overflow-hidden rounded-t-full rounded-b-lg bg-paper p-[3%] shadow-[0_28px_50px_-26px_rgba(36,46,82,0.5)] transition-transform duration-600 group-hover:-translate-y-1.5">
                      <img
                        src={LINE_IMAGES.cast}
                        alt={copy.title}
                        loading="lazy"
                        className="block h-full w-full rounded-t-full rounded-b-md object-cover"
                      />
                    </div>
                  )}
                </div>
                <div className="mt-6 flex items-center gap-3">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      frames ? "bg-ink" : "bg-clay",
                    )}
                  />
                  <span className="text-xs uppercase tracking-[0.22em] text-taupe">
                    {copy.label}
                  </span>
                </div>
                <h3 className="mt-2.5 font-display text-[28px] font-semibold leading-tight">
                  {copy.title}
                </h3>
                <p className="mt-2 text-pretty text-[15px] leading-[1.7] text-mocha">
                  {copy.desc}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 border-b border-ink pb-1 text-[15px] font-medium text-ink self-start">
                  {copy.cta}
                  <span
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
                  >
                    →
                  </span>
                </span>
              </Link>
            </FadeIn>
          );
        })}
      </div>
    </section>
  );
}
