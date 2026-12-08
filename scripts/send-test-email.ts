import "dotenv/config";
import { sendEmail } from "../src/lib/email/mailer";

const to = process.argv[2];
if (!to) {
  console.error("usage: tsx scripts/send-test-email.ts <email>");
  process.exit(1);
}

sendEmail({
  to,
  subject: "Gypsuma SMTP test",
  html: `<p>This is a test email from the Gypsuma server.</p><p>Sent at ${new Date().toISOString()}</p>`,
})
  .then(() => console.log(`OK: test email sent to ${to}`))
  .catch((err) => {
    console.error("FAILED:", err);
    process.exit(1);
  });
