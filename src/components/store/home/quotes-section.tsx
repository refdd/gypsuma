"use client";

import { FadeIn } from "@/components/store/fade-in";
import { useDictionary } from "@/hooks/use-dictionary";

export function QuotesSection() {
  const { t } = useDictionary();

  return (
    <section className="mx-auto max-w-[1100px] px-6 py-[70px]">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-5.5">
        {t.quotes.map(({ quote, by }, i) => (
          <FadeIn key={by} delay={i * 0.08}>
            <div className="rounded-3xl border border-line-soft bg-paper/60 px-8 py-8.5">
              <div className="font-display text-4xl font-medium leading-[0.6] text-clay">
                &ldquo;
              </div>
              <div className="mt-2.5 font-display text-xl font-medium leading-[1.55]">
                {quote}
              </div>
              <div className="mt-4 text-[13px] uppercase tracking-[0.12em] text-taupe">
                {by}
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
