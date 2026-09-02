import { describe, expect, it } from "vitest";
import { createPaystackReference } from "./paystack";

describe("createPaystackReference", () => {
  it("converts unsupported characters to Paystack-safe hyphens", () => {
    expect(createPaystackReference("shevify", "bronze_monthly", "abc def"))
      .toBe("shevify-bronze-monthly-abc-def");
  });

  it("keeps references within Paystack's allowed character set", () => {
    const reference = createPaystackReference("shevify", "bronze", Date.now(), "a.b=c-123");

    expect(reference).toMatch(/^[A-Za-z0-9.=-]+$/);
    expect(reference.length).toBeLessThanOrEqual(220);
  });
});
