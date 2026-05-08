/** Stroops per USDC unit. */
const STROOPS = 10_000_000n;

/** Format stroops as a human-readable USDC string (7 decimals). */
export function formatAmount(stroops: bigint): string {
  const whole = stroops / STROOPS;
  const frac = stroops % STROOPS;
  return `${whole}.${frac.toString().padStart(7, "0")}`;
}

/** Parse a USDC string into stroops. */
export function parseAmount(value: string): bigint {
  const [whole = "0", frac = ""] = value.split(".");
  return BigInt(whole) * STROOPS + BigInt(frac.padEnd(7, "0").slice(0, 7));
}

/** Validate a Stellar G... address. */
export function isValidAddress(address: string): boolean {
  return /^G[A-Z2-7]{54,55}$/.test(address);
}

/** Truncate a Stellar address for display: "GABC...XYZ". */
export function truncateAddress(address: string, chars = 4): string {
  if (address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

/** Map a severity string to a display colour class. */
export function severityColor(severity: string): string {
  const map: Record<string, string> = {
    Low: "text-blue-400",
    Medium: "text-yellow-400",
    High: "text-orange-400",
    Critical: "text-red-500",
  };
  return map[severity] ?? "text-gray-400";
}
