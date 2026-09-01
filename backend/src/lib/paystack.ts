import { env } from "../config/env.js";

export type PaystackTransaction = {
  status: boolean;
  message: string;
  data?: {
    id?: number;
    reference?: string;
    status?: string;
    amount?: number;
    currency?: string;
    paid_at?: string | null;
    metadata?: Record<string, unknown> | null;
    customer?: { email?: string | null };
  };
};

/**
 * Verifies a Paystack transaction server-side using the secret key.
 * This is the authoritative check that a payment actually succeeded — the
 * client never gets to assert its own payment state.
 *
 * Returns the transaction data on success, or null when verification fails.
 */
export const verifyPaystackTransaction = async (
  reference: string,
): Promise<PaystackTransaction["data"] | null> => {
  if (!env.PAYSTACK_SECRET_KEY) {
    return null;
  }

  let response: Response;
  try {
    response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );
  } catch {
    return null;
  }

  if (!response.ok) {
    return null;
  }

  let json: PaystackTransaction;
  try {
    json = (await response.json()) as PaystackTransaction;
  } catch {
    return null;
  }

  if (!json.status || !json.data || json.data.status !== "success") {
    return null;
  }

  return json.data;
};
