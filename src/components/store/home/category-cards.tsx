"use client";

import Link from "next/link";
import { FadeIn } from "@/components/store/fade-in";
import { useDictionary } from "@/hooks/use-dictionary";
import { useCategories } from "@/hooks/use-products";

export function CategoryCards() {
  const { lang, t } = useDictionary();
  const categories = useCategories();
  // Only categories with a card photo (set in the admin) appear here.
  const cards = categories
    .filter((c) => c.img)
    .map((c) => ({
      id: c.id,
      label: c.name[lang],
      img: c.img,
      sub: c.desc[lang],
      line: c.line,
    }));

  if (cards.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1240px] px-6 py-15">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5.5">
        {cards.map(({ id, label, img, sub, line }, i) => (
          <FadeIn key={id} delay={i * 0.08}>
            <Link
              href={`/shop?cat=${id}`}
              className="group relative block aspect-[4/3] overflow-hidden rounded-[26px] bg-linen"
            >
              <img
                src={img}
                alt={label}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-600 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-b from-transparent from-35% to-[rgba(24,20,16,0.72)]" />
              {line === "frames" && (
                <span className="absolute start-5 top-5 rounded-full bg-paper/85 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-ink backdrop-blur-sm">
                  {t.lines.frames.label}
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 p-6 text-cream">
                <div className="font-display text-[27px] font-semibold">
                  {label}
                </div>
                {sub && (
                  <div className="mt-1 text-[13.5px] opacity-85">{sub}</div>
                )}
              </div>
            </Link>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
