import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, beforeEach, describe, it } from "node:test";
import { convertV4MiniflareOptions, Miniflare, Response } from "miniflare";
import { clientKey } from "../src/client-key.js";

const ORIGIN = "https://portfolio.test";
const DAY = 24 * 60 * 60 * 1000;
const outDir = mkdtempSync(join(tmpdir(), "contact-test-"));
const mails = [];
let smtpFails = false;
let mf;

/** Stands in for every outgoing request: Turnstile and the SMTP stub. */
async function outbound(request) {
  const url = new URL(request.url);
  if (url.hostname === "challenges.cloudflare.com") {
    const token = (await request.formData()).get("response");
    return Response.json({ success: token === "valid", hostname: "portfolio.test" });
  }
  assert.equal(url.hostname, "smtp.stub");
  if (smtpFails) return new Response("no", { status: 500 });
  mails.push(await request.json());
  return new Response("ok");
}

const bundle = () => ({ type: "ESModule", path: "worker.js", contents: readFileSync(join(outDir, "worker.js"), "utf8") });

function start(bindings = {}) {
  return new Miniflare(convertV4MiniflareOptions({
    modules: [bundle()],
    compatibilityDate: "2026-10-01",
    compatibilityFlags: ["nodejs_compat"],
    durableObjects: { CONTACT_LIMITER: { className: "ContactLimiter", useSQLite: true } },
    bindings: { IP_HASH_SECRET: "test-hash", TURNSTILE_SECRET: "test-turnstile", ...bindings },
    outboundService: outbound,
  }));
}

const valid = { name: "Test", email: "test@example.com", message: "Hello there", "cf-turnstile-response": "valid" };

function send({ data = valid, ip = "203.0.113.1", headers = {}, body, method = "POST", worker = mf } = {}) {
  return worker.dispatchFetch(`${ORIGIN}/api/contact`, {
    method,
    headers: { "Content-Type": "application/json", Origin: ORIGIN, "CF-Connecting-IP": ip, ...headers },
    body: method === "GET" ? undefined : body ?? JSON.stringify(data),
    duplex: "half",
  });
}

const statuses = async (requests) => (await Promise.all(requests)).map((response) => response.status);
const count = (list, value) => list.filter((entry) => entry === value).length;

async function limiter() {
  const namespace = await mf.getDurableObjectNamespace("CONTACT_LIMITER");
  return namespace.get(namespace.idFromName("global"));
}

before(() => {
  execFileSync("npx", ["wrangler", "deploy", "--dry-run", "-c", "test/wrangler.test.jsonc", "--outdir", outDir], { stdio: "ignore" });
});
after(() => rmSync(outDir, { recursive: true, force: true }));

describe("contact endpoint", () => {
  beforeEach(async () => {
    await mf?.dispose();
    mf = start();
    mails.length = 0;
    smtpFails = false;
  });
  after(() => mf?.dispose());

  it("sends exactly one mail, to the owner only", async () => {
    const response = await send();
    assert.equal(response.status, 200);
    assert.equal(mails.length, 1);
    assert.equal(mails[0].reply.email, valid.email);
    assert.notEqual(mails[0].to, valid.email);
  });

  it("answers a filled honeypot with success but sends and books nothing", async () => {
    const response = await send({ data: { ...valid, hp_check: "x" } });
    assert.equal(response.status, 200);
    assert.equal(mails.length, 0);
    assert.equal(await (await limiter()).size(), 0);
  });

  it("rejects wrong method, origin and content type", async () => {
    assert.equal((await send({ method: "GET" })).status, 405);
    assert.equal((await send({ headers: { Origin: "https://evil.test" } })).status, 403);
    assert.equal((await send({ headers: { "Content-Type": "text/plain" } })).status, 415);
    assert.equal(mails.length, 0);
  });

  it("rejects bodies over 16 KB, with and without Content-Length", async () => {
    const big = JSON.stringify({ ...valid, message: "a".repeat(17000) });
    assert.equal((await send({ body: big })).status, 413);
    const stream = new Blob([big]).stream();
    assert.equal((await send({ body: stream })).status, 413);
    assert.equal(mails.length, 0);
  });

  it("validates strictly", async () => {
    const bad = [
      { name: { toString: 1 } }, { name: "a" }, { name: "a".repeat(201) }, { email: ["a@b.de"] },
      { email: "a@b.de,c@d.de" }, { message: "a".repeat(4001) }, { message: 5 }, { "cf-turnstile-response": 1 },
    ];
    for (const change of bad) assert.equal((await send({ data: { ...valid, ...change } })).status, 400, JSON.stringify(change));
    for (const body of ["{", "null", "[]", "5"]) assert.equal((await send({ body })).status, 400, body);
    assert.equal((await send({ data: { ...valid, message: "a".repeat(4000) } })).status, 200);
    assert.equal(mails.length, 1);
  });

  it("removes backslashes and quotes from the name", async () => {
    await send({ data: { ...valid, name: 'Max\\ "M"\r\nBcc: x\\' } });
    assert.equal(mails[0].reply.name, "Max M Bcc: x");
  });

  it("books nothing when the Turnstile check fails", async () => {
    const response = await send({ data: { ...valid, "cf-turnstile-response": "wrong" } });
    assert.equal(response.status, 403);
    assert.equal(await (await limiter()).size(), 0);
  });

  it("lets exactly 3 of 12 parallel requests of one IP through", async () => {
    const result = await statuses(Array.from({ length: 12 }, () => send()));
    assert.equal(count(result, 200), 3);
    assert.equal(count(result, 429), 9);
    assert.equal(mails.length, 3);
  });

  it("lets exactly 10 of 25 parallel requests of different IPs through", async () => {
    const result = await statuses(Array.from({ length: 25 }, (_, i) => send({ ip: `198.51.100.${i}` })));
    assert.equal(count(result, 200), 10);
    assert.equal(count(result, 429), 15);
    assert.equal(mails.length, 10);
  });

  it("counts an IPv6 /64 subnet as one client", async () => {
    const sameSubnet = ["2001:db8:1:2::1", "2001:0db8:0001:0002:ffff:ffff:ffff:ffff", "2001:DB8:1:2:a::", "2001:db8:1:2::4"];
    const result = await statuses(sameSubnet.map((ip) => send({ ip })));
    assert.equal(count(result, 200), 3);
    assert.equal(count(result, 429), 1);
    assert.equal((await send({ ip: "2001:db8:1:3::1" })).status, 200, "neighbouring subnet");
  });

  it("keeps IPv4-mapped addresses apart", async () => {
    const result = await statuses([1, 2, 3, 4].map((i) => send({ ip: `::ffff:198.51.100.${i}` })));
    assert.equal(count(result, 200), 4);
  });

  it("keeps the reservation when SMTP fails", async () => {
    smtpFails = true;
    assert.deepEqual(await statuses([send(), send(), send()]), [500, 500, 500]);
    smtpFails = false;
    assert.equal((await send()).status, 429);
    assert.equal(mails.length, 0);
  });

  it("stores a keyed hash, not the IP", async () => {
    await send({ ip: "203.0.113.77" });
    const stub = await limiter();
    assert.equal(await stub.size(), 1);
    assert.equal(await stub.count(0, "203.0.113.77"), 0);
  });

  it("applies the windows 3/10 min, 10/h and 10/24 h per IP", async () => {
    const stub = await limiter();
    const t = Date.now() - DAY / 2;
    const minute = 60_000;
    const book = async (offset) => stub.reserve("ip", t + offset * minute);
    for (const offset of [0, 1, 2]) assert.equal(await book(offset), true);
    assert.equal(await book(3), false);
    for (const offset of [13, 14, 15, 26, 27, 28, 39]) assert.equal(await book(offset), true, `${offset}`);
    assert.equal(await book(50), false, "11th within an hour");
    assert.equal(await book(300), false, "11th within 24 h");
    assert.equal(await book(24 * 60 + 1), true, "oldest one expired");
  });

  it("applies the global windows 10/h and 30/24 h", async () => {
    const stub = await limiter();
    const t = Date.now() - DAY / 2;
    const hour = 60 * 60_000;
    let next = 0;
    const book = (at) => stub.reserve(`ip${next++}`, at);
    for (let block = 0; block < 3; block++) {
      for (let i = 0; i < 10; i++) assert.equal(await book(t + block * 2 * hour + i), true);
      assert.equal(await book(t + block * 2 * hour + 20), false);
    }
    assert.equal(await book(t + 8 * hour), false, "31st within 24 h");
    assert.equal(await book(t + DAY + 100), true);
  });

  it("deletes records after 24 h by alarm, without further traffic", async () => {
    const stub = await limiter();
    await stub.reserve("old", Date.now() - DAY + 1500);
    assert.equal(await stub.size(), 1);
    await new Promise((resolve) => setTimeout(resolve, 3000));
    assert.equal(await stub.size(), 0);
  });
});

describe("client key", () => {
  it("shortens IPv6 to /64 and leaves IPv4 unchanged", () => {
    assert.equal(clientKey("203.0.113.5"), "203.0.113.5");
    assert.equal(clientKey("unknown"), "unknown");
    assert.equal(clientKey("::1"), "0:0:0:0::/64");
    assert.equal(clientKey("2001:db8::"), "2001:db8:0:0::/64");
    assert.equal(clientKey("2001:db8::5:6:7:8"), "2001:db8:0:0::/64");
    assert.equal(clientKey("::ffff:203.0.113.5"), "203.0.113.5");
  });
});

describe("fail closed", () => {
  beforeEach(() => (mails.length = 0));

  for (const [title, bindings] of [
    ["the hash secret is missing", { IP_HASH_SECRET: "" }],
    ["the Durable Object is unavailable", { CONTACT_LIMITER_BROKEN: true }],
  ]) {
    it(`sends nothing when ${title}`, async () => {
      const worker = bindings.CONTACT_LIMITER_BROKEN ? startBroken() : start(bindings);
      assert.equal((await send({ worker })).status, 503);
      assert.equal(mails.length, 0);
      await worker.dispose();
    });
  }
});

/** A Durable Object class that throws, to simulate an unavailable limiter. */
function startBroken() {
  return new Miniflare(convertV4MiniflareOptions({
    modules: [
      { type: "ESModule", path: "entry.js", contents: `import app from "./worker.js";
export default app;
export class ContactLimiter { fetch() {} reserve() { throw new Error("down"); } }` },
      bundle(),
    ],
    compatibilityDate: "2026-10-01",
    compatibilityFlags: ["nodejs_compat"],
    durableObjects: { CONTACT_LIMITER: { className: "ContactLimiter", useSQLite: true } },
    bindings: { IP_HASH_SECRET: "test-hash", TURNSTILE_SECRET: "test-turnstile" },
    outboundService: outbound,
  }));
}
