import { describe, expect, it } from "vitest";
import {
  PAYSTACK_CHARGE_CURRENCY,
  formatPaystackCharge,
  paystackPlanAmountsCents,
  toPaystackChargeAmount,
} from "./subscriptionPlans";

describe("toPaystackChargeAmount", () => {
  it("charges USD", () => {
    expect(PAYSTACK_CHARGE_CURRENCY).toBe("USD");
  });

  it("matches the USD amounts configured in Paystack", () => {
    expect(formatPaystackCharge(toPaystackChargeAmount(64900))).toBe("$649");
    expect(formatPaystackCharge(toPaystackChargeAmount(94900))).toBe("$949");
    expect(formatPaystackCharge(toPaystackChargeAmount(164000))).toBe("$1640");
    expect(formatPaystackCharge(toPaystackChargeAmount(658800))).toBe("$6588");
    expect(formatPaystackCharge(toPaystackChargeAmount(898800))).toBe("$8988");
    expect(formatPaystackCharge(toPaystackChargeAmount(1738800))).toBe("$17388");
  });

  it("passes USD cents through unchanged", () => {
    expect(toPaystackChargeAmount(1)).toBe(1);
    expect(toPaystackChargeAmount(64900)).toBe(64900);
  });

  it("produces valid amounts for every plan", () => {
    for (const cycles of Object.values(paystackPlanAmountsCents)) {
      for (const usdCents of Object.values(cycles)) {
        const charge = toPaystackChargeAmount(usdCents!);
        expect(Number.isInteger(charge)).toBe(true);
        expect(charge).toBe(usdCents!);
      }
    }
  });
});
