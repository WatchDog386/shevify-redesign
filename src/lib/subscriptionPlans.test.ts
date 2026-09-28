import { describe, expect, it } from "vitest";
import {
  PAYSTACK_CHARGE_CURRENCY,
  USD_TO_KES_RATE,
  formatPaystackCharge,
  paystackPlanAmountsCents,
  toPaystackChargeAmount,
} from "./subscriptionPlans";

describe("toPaystackChargeAmount", () => {
  it("charges KES while the USD payout account is in review", () => {
    expect(PAYSTACK_CHARGE_CURRENCY).toBe("KES");
  });

  it("matches the KES amounts configured in Paystack", () => {
    expect(formatPaystackCharge(toPaystackChargeAmount(64900))).toBe("KES 97,350");
    expect(formatPaystackCharge(toPaystackChargeAmount(94900))).toBe("KES 142,350");
    expect(formatPaystackCharge(toPaystackChargeAmount(164000))).toBe("KES 246,000");
    expect(formatPaystackCharge(toPaystackChargeAmount(658800))).toBe("KES 988,200");
    expect(formatPaystackCharge(toPaystackChargeAmount(898800))).toBe("KES 1,348,200");
    expect(formatPaystackCharge(toPaystackChargeAmount(1738800))).toBe("KES 2,608,200");
  });

  it("rounds up to a whole shilling so the charge always covers the USD price", () => {
    const charge = toPaystackChargeAmount(1);
    expect(charge % 100).toBe(0);
    expect(charge).toBeGreaterThanOrEqual(USD_TO_KES_RATE);
  });

  it("produces valid whole-shilling amounts for every plan", () => {
    for (const cycles of Object.values(paystackPlanAmountsCents)) {
      for (const usdCents of Object.values(cycles)) {
        const charge = toPaystackChargeAmount(usdCents!);
        expect(Number.isInteger(charge)).toBe(true);
        expect(charge % 100).toBe(0);
        expect(charge).toBeGreaterThanOrEqual(usdCents! * USD_TO_KES_RATE);
      }
    }
  });
});
