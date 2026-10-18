import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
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
  // Gmail only honours this if it is the SMTP_USER itself or a verified
  // "Send mail as" alias of it; otherwise Gmail rewrites From to SMTP_USER.
  const fromEmail = process.env.SMTP_FROM_EMAIL ?? process.env.SMTP_USER;
  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    replyTo: fromEmail,
    ...options,
  });
}
