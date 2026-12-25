const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

export const MAX_BODY_BYTES = 16 * 1024;

export const reply = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });

export const fail = (error, status) => reply({ success: false, error }, status);

/** Accepts only JSON sent by a page of this very origin. */
export function checkRequest(request) {
  if (request.method !== "POST") return fail("Method not allowed", 405);
  if (request.headers.get("Origin") !== new URL(request.url).origin) return fail("Forbidden origin", 403);
  const type = request.headers.get("Content-Type") ?? "";
  if (type.split(";")[0].trim().toLowerCase() !== "application/json") return fail("Unsupported media type", 415);
  return null;
}

/** Reads the body but stops at the limit, so it also holds without Content-Length. */
export async function readLimitedText(request, limit = MAX_BODY_BYTES) {
  if (Number(request.headers.get("Content-Length")) > limit) return null;
  const chunks = [];
  let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > limit) return null;
    chunks.push(chunk);
  }
  return new Blob(chunks).text();
}
