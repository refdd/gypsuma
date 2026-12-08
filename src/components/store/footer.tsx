"use client";

import Image from "next/image";
import Link from "next/link";
import { useDictionary } from "@/hooks/use-dictionary";
import { useCategories } from "@/hooks/use-products";
import { useSettings } from "@/hooks/use-settings";
import { phoneHref, socialLinks } from "@/lib/settings";

export function Footer() {
  const { lang, t } = useDictionary();
  const categories = useCategories();
  const settings = useSettings();
  const { phone, email } = settings.contact;

  const shopLinks = [
    { href: "/shop", label: t.allPieces },
    ...categories.map((c) => ({
      href: `/shop?cat=${c.id}`,
      label: c.name[lang],
    })),
  ];

  const pageLinks = [
    { href: "/about", label: t.navAbout },
    { href: "/blog", label: t.navBlog },
    { href: "/contact", label: t.navContact },
    { href: "/terms", label: t.termsTitle },
    { href: "/privacy", label: t.privacyTitle },
  ];

  return (
    <footer className="bg-ink text-gold-soft">
      <div className="mx-auto max-w-[1240px] px-6 pb-7.5 pt-[70px]">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-10">
          <div>
            <Image
              src="/images/logo-without-background-light.png"
              alt="Gypsuma"
              width={866}
              height={288}
              className="h-10 w-auto"
            />
            <p className="mt-3.5 max-w-[280px] text-sm leading-[1.75]">
              {t.footerTag}
            </p>
            <div className="mt-4.5 flex flex-wrap gap-2">
              {socialLinks(settings).map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener"
                  className="rounded-full border border-ink-soft px-4 py-2 text-[12.5px] text-gold-soft transition-colors hover:border-clay hover:text-[#E5C98E]"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-4 text-xs uppercase tracking-[0.2em] text-stone">
              {t.footShop}
            </div>
            <div className="flex flex-col items-start gap-2.5">
              {shopLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="whitespace-nowrap text-[14.5px] text-gold-soft transition-colors hover:text-cream"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-4 text-xs uppercase tracking-[0.2em] text-stone">
              {t.footPages}
            </div>
            <div className="flex flex-col items-start gap-2.5">
              {pageLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="whitespace-nowrap text-[14.5px] text-gold-soft transition-colors hover:text-cream"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-4 text-xs uppercase tracking-[0.2em] text-stone">
              {t.footContact}
            </div>
            <div className="flex flex-col gap-2.5 text-[14.5px]">
              {phone && (
                <a
                  dir="ltr"
                  href={phoneHref(settings)}
                  className="text-start transition-colors hover:text-cream"
                >
                  {phone}
                </a>
              )}
              {email && (
                <a
                  href={`mailto:`}
                  className="transition-colors hover:text-cream"
                >
                  {email}
                </a>
              )}
              <span>{t.cLocV}</span>
              <span className="text-[13px] text-stone">{t.footDelivery}</span>
            </div>
          </div>
        </div>

        <div className="mt-12.5 flex flex-wrap justify-between gap-4 border-t border-ink-soft pt-6 text-[13px] text-stone">
          <span>{t.footRights}</span>
          <span className="flex flex-wrap gap-4.5">
            <Link href="/terms" className="transition-colors hover:text-gold-soft">
              {t.footTerms}
            </Link>
            <Link
              href="/privacy"
              className="transition-colors hover:text-gold-soft"
            >
              {t.footPrivacy}
            </Link>
            <Link href="/admin" className="transition-colors hover:text-gold-soft">
              {t.adminLink}
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
