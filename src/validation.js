// No whitespace/control chars and no , ; : < > ( ) [ ] \ " so the address cannot add recipients or break headers.
const EMAIL_RE = /^[^\s\u0000-\u001f\u007f@.,;:<>()[\]\\"]+(\.[^\s\u0000-\u001f\u007f@.,;:<>()[\]\\"]+)*@[^\s\u0000-\u001f\u007f@.,;:<>()[\]\\"]+(\.[^\s\u0000-\u001f\u007f@.,;:<>()[\]\\"]+)+$/;
const MIN_TEXT = 2;
const MAX_NAME = 200;
const MAX_EMAIL = 320;
const MAX_MESSAGE = 4000;
const MAX_TOKEN = 2048;

/** Strips control characters and quoting characters so a name can never break a mail header. */
const cleanName = (value) => value.replace(/[\u0000-\u001f\u007f<>"\\]/g, " ").replace(/\s+/g, " ").trim();

const isWithin = (value, max) => value.length >= MIN_TEXT && value.length <= max;

const isOptionalString = (value) => value === undefined || typeof value === "string";

/** Returns the parsed object, or null for anything that is not a plain JSON object. */
export function parseJsonObject(text) {
  try {
    const data = JSON.parse(text);
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

/** True when the hidden field, which people never see, was filled in. */
export const isHoneypotFilled = (data) => data.hp_check !== undefined && data.hp_check !== "";

function hasValidTypes(data) {
  return (
    [data.name, data.email, data.message].every((value) => typeof value === "string") &&
    isOptionalString(data["cf-turnstile-response"])
  );
}

/** Returns the cleaned fields, or null when anything is invalid. */
export function validateContact(data) {
  if (!hasValidTypes(data)) return null;
  const name = cleanName(data.name);
  const email = data.email.trim();
  const message = data.message.trim();
  const token = data["cf-turnstile-response"] ?? "";
  if (!isWithin(name, MAX_NAME) || !isWithin(message, MAX_MESSAGE)) return null;
  if (email.length > MAX_EMAIL || !EMAIL_RE.test(email) || token.length > MAX_TOKEN) return null;
  return { name, email, message, token };
}
