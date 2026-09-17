"use client";

import Link from "next/link";
import { FadeIn } from "@/components/store/fade-in";
import { buttonVariants } from "@/components/ui/button";
import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";
import { useSettings } from "@/hooks/use-settings";
import { whatsappHref } from "@/lib/settings";

export function CustomCta() {
  const { t } = useDictionary();
  const whatsappUrl = whatsappHref(useSettings());

  return (
    <section className="mx-auto max-w-[1240px] px-6 pb-25 pt-7.5 text-center">
      <FadeIn>
        <div className="rounded-[30px] border border-line-soft bg-linear-to-b from-paper to-[#F5F0E5] px-7 py-[clamp(44px,7vw,76px)]">
          <Kicker>{t.ctaKicker}</Kicker>
          <h2 className="mx-auto mt-3.5 max-w-[640px] text-balance font-display text-[clamp(30px,4.4vw,54px)] font-semibold leading-[1.12]">
            {t.ctaTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-[520px] leading-[1.7] text-coffee">
            {t.ctaSub}
          </p>
          <div className="mt-7.5 flex flex-wrap justify-center gap-3.5">
            <Link
              href="/shop?cat=names"
              className={buttonVariants({ variant: "primary", size: "lg" })}
            >
              {t.ctaBtn}
            </Link>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                {t.ctaWhats}
              </a>
            )}
          </div>
        </div>
      </FadeIn>
    </section>
  );
}
