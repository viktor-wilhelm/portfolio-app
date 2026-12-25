import { WorkerMailer } from "worker-mailer";

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ENTITIES[char]);

const smtpConfig = (env) => ({
  host: env.SMTP_HOST,
  port: Number(env.SMTP_PORT),
  secure: env.SMTP_SECURE !== "false",
  credentials: { username: env.SMTP_USER, password: env.SMTP_PASS },
  authType: "plain",
});

const ownerMail = (env, { name, email, message }) => ({
  from: { name: "Website Kontakt", email: env.MAIL_FROM },
  to: env.MAIL_TO,
  reply: { name, email },
  subject: "Website Contact Form",
  html: `<strong>Name:</strong> ${escapeHtml(name)}<br>
<strong>Email:</strong> ${escapeHtml(email)}<br><br>
<strong>Message:</strong><br>${escapeHtml(message).replace(/\r?\n/g, "<br>")}`,
});

/** The only mail this Worker sends: one message to the portfolio owner, no retry. */
export const sendOwnerMail = (env, contact) => WorkerMailer.send(smtpConfig(env), ownerMail(env, contact));
