"use client";

import Link from "next/link";
import { FadeIn } from "@/components/store/fade-in";
import { useDictionary } from "@/hooks/use-dictionary";
import { useCategories } from "@/hooks/use-products";

/** Hero images for the home cards, keyed by built-in category id. */
const CARD_IMAGES: Record<string, string> = {
  names: "/images/p02.png",
  vases: "/images/p07.png",
  sets: "/images/p12.png",
};

export function CategoryCards() {
  const { lang, t } = useDictionary();
  const categories = useCategories();
  const cards = categories
    .filter((c) => CARD_IMAGES[c.id])
    .map((c) => ({
      id: c.id,
      label: c.name[lang],
      img: CARD_IMAGES[c.id],
      sub: t.catCardSubs[c.id] ?? "",
    }));

  if (cards.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1240px] px-6 py-15">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5.5">
        {cards.map(({ id, label, img, sub }, i) => (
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
