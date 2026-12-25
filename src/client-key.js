const GROUPS = 8;
const PREFIX_GROUPS = 4;
const MAPPED_IPV4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i;

/** Writes out all eight groups of an IPv6 address, without leading zeros. */
function expandIpv6(ip) {
  const [head, tail] = ip.split("::").map((part) => part.split(":").filter(Boolean));
  const zeros = tail ? Array(GROUPS - head.length - tail.length).fill("0") : [];
  return [...head, ...zeros, ...(tail ?? [])].map((group) => parseInt(group, 16).toString(16));
}

/**
 * What the per-IP limits count: an IPv4 address as is, an IPv6 address by its
 * /64 subnet, because one connection can freely switch addresses inside it.
 */
export function clientKey(ip) {
  const mapped = ip.match(MAPPED_IPV4);
  if (mapped) return mapped[1];
  if (!ip.includes(":")) return ip;
  return `${expandIpv6(ip).slice(0, PREFIX_GROUPS).join(":")}::/64`;
}
