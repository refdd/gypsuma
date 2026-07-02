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
  await transporter.sendMail({
    from: `"${fromName}" <${process.env.SMTP_USER}>`,
    ...options,
  });
}
