"use client";

import { useEffect } from "react";
import { useOrderStore } from "@/stores/order-store";

/** Google Merchant Center account the reviews are collected for. */
const MERCHANT_ID = 5912596199;
const PLATFORM_SRC =
  "https://apis.google.com/js/platform.js?onload=renderOptIn";
/** Pieces are made to order in 3–7 days; Google emails the survey after this. */
const DELIVERY_DAYS = 7;

interface SurveyOptIn {
  merchant_id: number;
  order_id: string;
  email: string;
  delivery_country: string;
  estimated_delivery_date: string;
}

declare global {
  interface Window {
    renderOptIn?: () => void;
    gapi?: {
      load: (name: string, callback: () => void) => void;
      surveyoptin?: { render: (options: SurveyOptIn) => void };
    };
  }
}

function estimatedDeliveryDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + DELIVERY_DAYS);
  // Local calendar date as YYYY-MM-DD.
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Google Customer Reviews opt-in for the order confirmation page: asks the
 * shopper whether Google may email them a survey after delivery. Shown once,
 * right after checkout, and only when the shopper gave an email (it is
 * optional at checkout and Google requires one).
 */
export function GoogleReviewsOptIn() {
  const optIn = useOrderStore((state) => state.reviewOptIn);
  const setReviewOptIn = useOrderStore((state) => state.setReviewOptIn);

  useEffect(() => {
    if (!optIn) return;

    const render = () => {
      window.gapi?.load("surveyoptin", () => {
        window.gapi?.surveyoptin?.render({
          merchant_id: MERCHANT_ID,
          order_id: optIn.orderNo,
          email: optIn.email,
          // The store delivers within Egypt only.
          delivery_country: "EG",
          estimated_delivery_date: estimatedDeliveryDate(),
        });
        setReviewOptIn(null);
      });
    };

    if (window.gapi) {
      render();
      return;
    }
    // platform.js calls this global once it has loaded.
    window.renderOptIn = render;
    if (!document.querySelector(`script[src="${PLATFORM_SRC}"]`)) {
      const script = document.createElement("script");
      script.src = PLATFORM_SRC;
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    }
  }, [optIn, setReviewOptIn]);

  return null;
}
