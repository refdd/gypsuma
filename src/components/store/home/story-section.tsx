"use client";

import Link from "next/link";
import { FadeIn } from "@/components/store/fade-in";
import { buttonVariants } from "@/components/ui/button";
import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";

export function StorySection() {
  const { t } = useDictionary();

  return (
    <section className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(320px,1fr))] items-center gap-[54px] px-6 py-[70px]">
      <FadeIn className="relative">
        <img
          src="/images/p11.png"
          alt="Inside the Gypsuma workshop"
          className="block aspect-square w-full rounded-[28px] object-cover"
        />
        <div className="absolute -bottom-4.5 -end-3 rounded-2xl bg-clay px-5.5 py-4 font-display text-base font-semibold text-[#FFFDF9] shadow-[0_16px_36px_rgba(36,46,82,0.18)]">
          {t.storyBadge}
        </div>
      </FadeIn>
      <FadeIn delay={0.1}>
        <Kicker>{t.storyKicker}</Kicker>
        <h2 className="mt-3.5 text-balance font-display text-[clamp(32px,4vw,48px)] font-semibold leading-[1.12]">
          {t.storyTitle}
        </h2>
        <p className="mt-5 text-pretty leading-[1.8] text-coffee">{t.storyP1}</p>
        <p className="mt-3.5 text-pretty leading-[1.8] text-coffee">
          {t.storyP2}
        </p>
        <Link
          href="/about"
          className={`${buttonVariants({ variant: "outline", size: "lg" })} mt-7`}
        >
          {t.storyCta}
        </Link>
      </FadeIn>
    </section>
  );
}
