"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { GoogleReviewsOptIn } from "@/components/store/checkout/google-reviews-opt-in";
import { buttonVariants } from "@/components/ui/button";
import { useDictionary } from "@/hooks/use-dictionary";
import { useSettings } from "@/hooks/use-settings";
import { whatsappHref } from "@/lib/settings";
import { useOrderStore } from "@/stores/order-store";

export function SuccessContent() {
  const { t } = useDictionary();
  const lastOrderNo = useOrderStore((state) => state.lastOrderNo);
  const settings = useSettings();
  // Lets the shopper open a chat with the store about this exact order.
  const whatsappUrl = lastOrderNo
    ? whatsappHref(settings, t.whatsappOrderMsg.replace("{no}", lastOrderNo))
    : "";

  return (
    <main className="mx-auto max-w-[680px] px-6 pb-[130px] pt-25 text-center">
      <Image
        src="/images/logo-without-background.png"
        alt="Gypsuma"
        width={866}
        height={288}
        priority
        className="mx-auto mb-9 h-12 w-auto"
      />
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 16 }}
        className="mx-auto flex h-[88px] w-[88px] items-center justify-center rounded-full bg-[#DCE9D5]"
      >
        <svg width="40" height="40" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="19" fill="none" stroke="#5F8A4E" strokeWidth="2" />
          <path
            d="M12 20.5l6 6 10-12"
            fill="none"
            stroke="#5F8A4E"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>

      <h1 className="mt-7 font-display text-[clamp(34px,5vw,52px)] font-semibold">
        {t.successTitle}
      </h1>
      {lastOrderNo && (
        <div className="mt-3.5 text-lg font-semibold tracking-[0.08em] text-clay">
          {t.successOrderPrefix}
          {lastOrderNo}
        </div>
      )}
      <p className="mx-auto mt-4 max-w-[440px] leading-[1.75] text-coffee">
        {t.successSub}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3.5">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener"
            className={buttonVariants({ variant: "accent", size: "lg" })}
          >
            {t.whatsappOrderBtn}
          </a>
        )}
        <Link
          href="/shop"
          className={buttonVariants({ variant: "primary", size: "lg" })}
        >
          {t.keepShopping}
        </Link>
        <Link
          href="/"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          {t.backHome}
        </Link>
      </div>
      <GoogleReviewsOptIn />
    </main>
  );
}
