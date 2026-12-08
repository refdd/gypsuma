"use client";

import { FadeIn } from "@/components/store/fade-in";
import { useDictionary } from "@/hooks/use-dictionary";
import { PROMO_CODE } from "@/lib/i18n";

export function OfferBanner() {
  const { t } = useDictionary();

  return (
    <section className="mx-auto max-w-[1240px] px-6 py-10">
      <FadeIn>
        <div className="relative flex flex-wrap items-center justify-between gap-7.5 overflow-hidden rounded-[30px] bg-ink p-[clamp(36px,6vw,64px)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(213,173,88,0.35),transparent_55%)]" />
          <div className="relative max-w-[560px]">
            <div className="text-xs uppercase tracking-[0.24em] text-clay-soft">
              {t.offerKicker}
            </div>
            <div className="mt-3 font-display text-[clamp(28px,3.6vw,44px)] font-semibold leading-[1.15] text-cream">
              {t.offerTitle}
            </div>
            <div className="mt-3 text-[15px] leading-[1.7] text-gold-soft">
              {t.offerSub}
            </div>
          </div>
          <div className="relative flex flex-col items-center gap-2.5">
            <div className="rounded-[14px] border border-dashed border-clay bg-clay/12 px-8.5 py-4 font-mono text-2xl font-semibold tracking-[0.18em] text-[#E5C98E]">
              {PROMO_CODE}
            </div>
            <div className="text-[12.5px] text-[#8590AA]">{t.offerSmall}</div>
          </div>
        </div>
      </FadeIn>
    </section>
  );
}
