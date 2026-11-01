import nodemailer from "nodemailer";

const port = Number(process.env.SMTP_PORT ?? 465);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST ?? "smtp.gmail.com",
  port,
  secure: port === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
}) {
  const fromName = process.env.SMTP_FROM_NAME ?? "Gypsuma";
  // Most providers only honour this if it is the SMTP_USER itself or a
  // verified alias of it; otherwise the provider rewrites From to SMTP_USER.
  const fromEmail = process.env.SMTP_FROM_EMAIL ?? process.env.SMTP_USER;
  return transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    replyTo: fromEmail,
    ...options,
  });
}
