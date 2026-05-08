import { describe, it, expect } from "vitest";
import { formatAmount, parseAmount, isValidAddress, truncateAddress, severityColor } from "../src/utils.js";

describe("formatAmount", () => {
  it("formats whole units", () => expect(formatAmount(10_000_000n)).toBe("1.0000000"));
  it("formats zero", () => expect(formatAmount(0n)).toBe("0.0000000"));
  it("round-trips with parseAmount", () => {
    const s = 123_456_789n;
    expect(parseAmount(formatAmount(s))).toBe(s);
  });
});

describe("parseAmount", () => {
  it("parses whole units", () => expect(parseAmount("1")).toBe(10_000_000n));
  it("parses fractional", () => expect(parseAmount("1.5")).toBe(15_000_000n));
});

describe("isValidAddress", () => {
  it("accepts valid G address", () =>
    expect(isValidAddress("GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN")).toBe(true));
  it("rejects short address", () => expect(isValidAddress("GABC")).toBe(false));
  it("rejects non-G prefix", () =>
    expect(isValidAddress("SAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN")).toBe(false));
});

describe("truncateAddress", () => {
  it("truncates long address", () => {
    expect(truncateAddress("GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN")).toBe("GAAZ...CCWN");
  });
});

describe("severityColor", () => {
  it("returns red for Critical", () => expect(severityColor("Critical")).toBe("text-red-500"));
  it("returns blue for Low", () => expect(severityColor("Low")).toBe("text-blue-400"));
  it("returns fallback for unknown", () => expect(severityColor("Unknown")).toBe("text-gray-400"));
});
