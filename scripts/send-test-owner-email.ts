import "dotenv/config";
import { sendEmail } from "../src/lib/email/mailer";
import {
  ownerNotificationHtml,
  ownerNotificationSubject,
} from "../src/lib/email/owner-notification";
import type { Order } from "../src/lib/types";

// Sends a sample owner "new order" alert using fake order data.
const to = process.argv[2] ?? process.env.ORDER_NOTIFY_EMAIL;
if (!to) {
  console.error("usage: tsx scripts/send-test-owner-email.ts <email>");
  process.exit(1);
}

const sample: Order = {
  no: "GYP-TEST-001",
  date: new Date().toISOString(),
  items: [
    { productId: "p1", productSlug: "name-plaque", productImg: "", name: "Custom Name Plaque", variantId: "", variant: "", qty: 1, price: 450, note: "Mariam" },
    { productId: "p2", productSlug: "wall-art", productImg: "", name: "Gypsum Wall Art", variantId: "v1", variant: "60 × 90 cm", qty: 2, price: 300, note: "" },
  ],
  subtotal: 1050,
  discount: 105,
  delivery: 0,
  total: 945,
  payment: "cod",
  customer: {
    name: "Test Customer",
    phone: "+201012345678",
    email: "customer@example.com",
    city: "Cairo",
    address: "12 Example St, Maadi",
    notes: "Please call before delivery",
  },
  location: { lat: 29.9602, lng: 31.2569, label: "Maadi, Cairo" },
  status: "new",
};

sendEmail({ to, subject: ownerNotificationSubject(sample), html: ownerNotificationHtml(sample) })
  .then(() => console.log(`OK: sample owner email sent to ${to}`))
  .catch((err) => { console.error("FAILED:", err); process.exit(1); });
