import { DurableObject } from "cloudflare:workers";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/* Sliding windows as [maximum sends, window length]. */
const IP_LIMITS = [[3, 10 * MINUTE], [10, HOUR], [10, DAY]];
const GLOBAL_LIMITS = [[10, HOUR], [30, DAY]];

/**
 * One instance counts all sends. A Durable Object is single-threaded and there
 * is no await between checking and inserting, so a reservation is atomic.
 */
export class ContactLimiter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS hits (at INTEGER NOT NULL, ip TEXT NOT NULL)");
  }

  /** Books one send and returns true, or returns false when a limit is reached. */
  async reserve(ipHash, now = Date.now()) {
    this.purge(now);
    if (this.isFull(IP_LIMITS, now, ipHash) || this.isFull(GLOBAL_LIMITS, now)) return false;
    this.sql.exec("INSERT INTO hits (at, ip) VALUES (?, ?)", now, ipHash);
    await this.scheduleCleanup();
    return true;
  }

  isFull(limits, now, ipHash) {
    return limits.some(([max, span]) => this.count(now - span, ipHash) >= max);
  }

  count(since, ipHash) {
    const query = "SELECT COUNT(*) AS n FROM hits WHERE at > ?";
    const cursor = ipHash
      ? this.sql.exec(`${query} AND ip = ?`, since, ipHash)
      : this.sql.exec(query, since);
    return cursor.one().n;
  }

  /** Number of stored records, used by the tests to prove deletion. */
  size() {
    return this.sql.exec("SELECT COUNT(*) AS n FROM hits").one().n;
  }

  purge(now) {
    this.sql.exec("DELETE FROM hits WHERE at <= ?", now - DAY);
  }

  /** The alarm fires when the oldest record turns 24 h old, even without new traffic. */
  async scheduleCleanup() {
    const { oldest } = this.sql.exec("SELECT MIN(at) AS oldest FROM hits").one();
    if (oldest !== null) await this.ctx.storage.setAlarm(oldest + DAY);
  }

  async alarm() {
    this.purge(Date.now());
    await this.scheduleCleanup();
  }
}
