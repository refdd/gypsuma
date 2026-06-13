"use client";

import { useDictionary } from "@/hooks/use-dictionary";

/** Shared layout for the Terms & Privacy pages. */
export function LegalPage({ kind }: { kind: "terms" | "privacy" }) {
  const { t } = useDictionary();
  const title = kind === "terms" ? t.termsTitle : t.privacyTitle;
  const sections = kind === "terms" ? t.terms : t.privacy;

  return (
    <main className="mx-auto max-w-[760px] px-6 pb-25 pt-16">
      <h1 className="font-display text-[clamp(36px,5vw,54px)] font-semibold">
        {title}
      </h1>
      <div className="mt-3 text-[13.5px] text-taupe">{t.lastUpdated}</div>
      <div className="mt-9">
        {sections.map(({ heading, body }) => (
          <div key={heading} className="mb-7.5">
            <h2 className="mb-2.5 font-display text-[23px] font-semibold">
              {heading}
            </h2>
            <p className="text-pretty text-[15.5px] leading-[1.85] text-coffee">
              {body}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
