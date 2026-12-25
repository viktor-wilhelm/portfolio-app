const LOCAL_HOSTS = ["localhost", "127.0.0.1"];
const TURNSTILE_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

async function askSiteverify(token, ip, secret) {
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  return (await fetch(TURNSTILE_URL, { method: "POST", body })).json();
}

/**
 * Verifies the Turnstile token server-side and checks that it was issued for
 * this hostname. Fails closed when TURNSTILE_SECRET is missing; only local
 * `wrangler dev` (localhost) skips the check, matching the frontend.
 */
export async function verifyTurnstile(token, ip, hostname, env) {
  if (LOCAL_HOSTS.includes(hostname)) return true;
  if (!env.TURNSTILE_SECRET) console.error("TURNSTILE_SECRET not set: request rejected");
  if (!env.TURNSTILE_SECRET || !token) return false;
  try {
    const result = await askSiteverify(token, ip, env.TURNSTILE_SECRET);
    return result.success === true && result.hostname === hostname;
  } catch (err) {
    console.error("Turnstile verification failed:", err?.message);
    return false;
  }
}
