"use client";

import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";
import { useSettings } from "@/hooks/use-settings";
import { socialLinks, whatsappHref } from "@/lib/settings";
import { ContactForm } from "./contact-form";

export function ContactContent() {
  const { t } = useDictionary();
  const settings = useSettings();
  const { phone, whatsapp, email } = settings.contact;
  const whatsappUrl = whatsappHref(settings);
  const socials = socialLinks(settings);

  const infoRows = [
    { label: t.cLoc, value: t.cLocV },
    { label: t.cHours, value: t.cHoursV },
  ];

  return (
    <main className="mx-auto max-w-[1240px] px-6 pb-25 pt-16">
      <Kicker>{t.contactKicker}</Kicker>
      <h1 className="mt-3 font-display text-[clamp(38px,5vw,60px)] font-semibold leading-[1.08]">
        {t.contactTitle}
      </h1>
      <p className="mb-11 mt-3.5 max-w-[540px] leading-[1.7] text-coffee">
        {t.contactSub}
      </p>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] items-start gap-10">
        <div className="flex flex-col gap-3.5">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener"
              className="flex justify-between gap-4 rounded-[18px] border border-line-soft bg-paper/60 px-6 py-5.5 transition-colors hover:bg-paper"
            >
              <span className="text-[15.5px] font-semibold">{t.cWhats}</span>
              <span dir="ltr" className="text-stone">
                {whatsapp || phone}
              </span>
            </a>
          )}
          {email && (
            <a
              href={`mailto:`}
              className="flex justify-between gap-4 rounded-[18px] border border-line-soft bg-paper/60 px-6 py-5.5 transition-colors hover:bg-paper"
            >
              <span className="text-[15.5px] font-semibold">{t.cEmail}</span>
              <span className="text-stone">{email}</span>
            </a>
          )}
          {infoRows.map(({ label, value }) => (
            <div
              key={label}
              className="flex justify-between gap-4 rounded-[18px] border border-line-soft bg-paper/60 px-6 py-5.5"
            >
              <span className="text-[15.5px] font-semibold">{label}</span>
              <span className="text-stone">{value}</span>
            </div>
          ))}
          {socials.length > 0 && (
          <div className="rounded-[18px] border border-line-soft bg-paper/60 px-6 py-5.5">
            <div className="mb-3 text-[15.5px] font-semibold">{t.followUs}</div>
            <div className="flex flex-wrap gap-2.5">
              {socials.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener"
                  className="rounded-full border border-border-soft px-4.5 py-2 text-[13.5px] text-ink transition-colors hover:bg-[#F0E9DB]"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
          )}
        </div>

        <ContactForm />
      </div>
    </main>
  );
}
