"use client";

import Link from "next/link";
import { FadeIn } from "@/components/store/fade-in";
import { buttonVariants } from "@/components/ui/button";
import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";

const GALLERY = [
  "/images/p03.png",
  "/images/p06.png",
  "/images/p12.png",
  "/images/p05.png",
];

export function AboutContent() {
  const { t } = useDictionary();

  return (
    <main className="mx-auto max-w-[1240px] px-6 pb-25 pt-16">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] items-center gap-[54px]">
        <FadeIn>
          <Kicker>{t.aboutKicker}</Kicker>
          <h1 className="mt-3.5 text-balance font-display text-[clamp(38px,5vw,60px)] font-semibold leading-[1.1]">
            {t.aboutTitle}
          </h1>
          <p className="mt-5.5 text-pretty text-[16.5px] leading-[1.85] text-coffee">
            {t.aboutP1}
          </p>
          <p className="mt-3.5 text-pretty text-[16.5px] leading-[1.85] text-coffee">
            {t.aboutP2}
          </p>
          <p className="mt-3.5 text-pretty text-[16.5px] leading-[1.85] text-coffee">
            {t.aboutP3}
          </p>
        </FadeIn>
        <FadeIn delay={0.1}>
          <img
            src="/images/p11.png"
            alt="Gypsuma workshop"
            className="block aspect-[4/5] w-full rounded-[28px] object-cover"
          />
        </FadeIn>
      </div>

      {/* Frames — the studio's second craft */}
      <section className="mt-[90px] overflow-hidden rounded-[32px] border border-line-soft bg-linear-to-br from-paper to-cream-deep">
        <div className="grid items-center gap-10 p-7 sm:p-10 md:grid-cols-[1.1fr_1fr] md:gap-14 md:p-14">
          <FadeIn className="order-2 md:order-1">
            <Kicker>{t.aboutFramesKicker}</Kicker>
            <h2 className="mt-3.5 text-balance font-display text-[clamp(30px,3.8vw,46px)] font-semibold leading-[1.12]">
              {t.aboutFramesTitle}
            </h2>
            <p className="mt-5 text-pretty text-[16.5px] leading-[1.85] text-coffee">
              {t.aboutFramesP}
            </p>
            <Link
              href="/shop?line=frames"
              className={`${buttonVariants({ variant: "primary", size: "lg" })} mt-7`}
            >
              {t.aboutFramesCta}
            </Link>
          </FadeIn>
          <FadeIn delay={0.1} className="order-1 md:order-2">
            <div className="mx-auto max-w-[520px] rotate-[0.8deg] rounded-[5px] bg-[#2a2622] p-[2.4%] shadow-[0_40px_70px_-34px_rgba(36,30,22,0.6)]">
              <div className="bg-paper p-[5.5%] shadow-[inset_0_2px_6px_rgba(0,0,0,0.16)]">
                <img
                  src="/images/frame-01.webp"
                  alt={t.aboutFramesTitle}
                  loading="lazy"
                  className="block aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <div className="mt-[90px]">
        <h2 className="mb-7.5 font-display text-[clamp(28px,3.4vw,42px)] font-semibold">
          {t.valuesTitle}
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5.5">
          {t.values.map(({ n, title, desc }, i) => (
            <FadeIn key={n} delay={i * 0.08}>
              <div className="rounded-3xl border border-line-soft bg-paper/60 p-8">
                <div className="font-display text-[34px] font-semibold text-clay">
                  {n}
                </div>
                <div className="mt-2.5 font-display text-[21px] font-semibold">
                  {title}
                </div>
                <div className="mt-2 text-[14.5px] leading-[1.7] text-mocha">
                  {desc}
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>

      <div className="mt-[70px] grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        {GALLERY.map((src) => (
          <img
            key={src}
            src={src}
            alt="Gypsuma pieces"
            className="block aspect-square w-full rounded-[22px] object-cover"
          />
        ))}
      </div>
    </main>
  );
}
