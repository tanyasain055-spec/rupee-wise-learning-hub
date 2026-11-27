import { describe, expect, it } from "vitest";
import { calcEmi, calcSip, inr } from "../lib/finance";

describe("finance", () => {
  it("EMI for ₹1,00,000 at 12% for 12 months is about ₹8,885", () => {
    expect(Math.round(calcEmi(100000, 12, 12).emi)).toBe(8885);
  });
  it("EMI with 0% interest splits evenly", () => {
    expect(calcEmi(12000, 0, 12).emi).toBe(1000);
  });
  it("SIP of ₹1,000 for 1 year at 12% grows to about ₹12,809", () => {
    expect(Math.round(calcSip(1000, 12, 1).futureValue)).toBe(12809);
  });
  it("formats in Indian grouping", () => {
    expect(inr(1234567)).toBe("₹12,34,567");
  });
});
