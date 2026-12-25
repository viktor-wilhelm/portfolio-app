import { clientKey } from "./src/client-key.js";
import { checkRequest, fail, readLimitedText, reply } from "./src/http.js";
import { sendOwnerMail } from "./src/mail.js";
import { reserveSlot } from "./src/reserve-slot.js";
import { verifyTurnstile } from "./src/turnstile.js";
import { isHoneypotFilled, parseJsonObject, validateContact } from "./src/validation.js";

export { ContactLimiter } from "./src/contact-limiter.js";

/** Cheap burst filter in front of everything else (3 requests per minute and location). */
async function isBurst(env, ip) {
  if (!env.RATE_LIMITER) return false;
  const { success } = await env.RATE_LIMITER.limit({ key: ip });
  return !success;
}

/** Only checked and bot-verified requests reach the limiter, then exactly one mail. */
async function deliver(contact, ip, request, env) {
  const { hostname } = new URL(request.url);
  if (!(await verifyTurnstile(contact.token, ip, hostname, env))) return fail("Bot check failed", 403);
  const slot = await reserveSlot(env, clientKey(ip));
  if (slot === "limited") return fail("Too many requests", 429);
  if (slot !== "ok") return fail("Service unavailable", 503);
  try {
    await sendOwnerMail(env, contact);
  } catch (err) {
    console.error("SMTP send failed:", err?.message);
    return fail("Mail delivery failed", 500);
  }
  return reply({ success: true });
}

async function handleContact(request, env) {
  const rejected = checkRequest(request);
  if (rejected) return rejected;
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  if (await isBurst(env, clientKey(ip))) return fail("Too many requests", 429);
  const text = await readLimitedText(request);
  if (text === null) return fail("Payload too large", 413);
  const data = parseJsonObject(text);
  if (!data) return fail("Invalid JSON", 400);
  // Pretend success, so a bot does not learn which field gave it away.
  if (isHoneypotFilled(data)) return reply({ success: true });
  const contact = validateContact(data);
  if (!contact) return fail("Invalid input data", 400);
  return deliver(contact, ip, request, env);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/contact") return handleContact(request, env);
    return env.ASSETS.fetch(request);
  },
};
