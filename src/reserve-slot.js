const encoder = new TextEncoder();

/** Keyed hash, so the stored value cannot be turned back into an IP without the secret. */
async function hashIp(ip, secret) {
  const algorithm = { name: "HMAC", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), algorithm, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(ip));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Returns "ok", "limited" or "unavailable". Anything but "ok" means: no mail.
 */
export async function reserveSlot(env, ip) {
  if (!env.IP_HASH_SECRET || !env.CONTACT_LIMITER) {
    console.error("Contact limiter not configured: request rejected");
    return "unavailable";
  }
  try {
    const limiter = env.CONTACT_LIMITER.get(env.CONTACT_LIMITER.idFromName("global"));
    return (await limiter.reserve(await hashIp(ip, env.IP_HASH_SECRET))) ? "ok" : "limited";
  } catch (err) {
    console.error("Contact limiter failed:", err?.message);
    return "unavailable";
  }
}
