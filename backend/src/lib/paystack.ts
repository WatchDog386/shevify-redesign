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

export type PaystackInitializeResponse = {
  status: boolean;
  message: string;
  data?: {
    authorization_url?: string;
    access_code?: string;
    reference?: string;
  };
};

/**
 * Initializes a Paystack transaction server-side using the secret key.
 *
 * The checkout flow must NOT rely on Paystack's browser-side
 * `checkout/request_inline` endpoint (Paystack Inline SDK), because that
 * endpoint rejects valid requests with a bare 400 and gives the client no
 * usable error. Instead we create the transaction here with the secret key
 * and hand the resulting `access_code` to the inline SDK, which then opens
 * the payment iframe without making any further API call.
 *
 * Returns the raw Paystack response (including its `message`) so callers
 * can surface the real reason for a rejection instead of a generic 400.
 */
export const initializePaystackTransaction = async (params: {
  email: string;
  amount: number;
  currency?: string;
  plan?: string;
  reference?: string;
  metadata?: Record<string, unknown>;
}): Promise<PaystackInitializeResponse> => {
  let response: Response;
  try {
    response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: params.email,
        amount: params.amount,
        currency: params.currency ?? "USD",
        ...(params.plan ? { plan: params.plan } : {}),
        reference: params.reference,
        metadata: params.metadata ?? {},
      }),
    });
  } catch {
    return { status: false, message: "Could not reach Paystack. Please try again." };
  }

  let json: PaystackInitializeResponse;
  try {
    json = (await response.json()) as PaystackInitializeResponse;
  } catch {
    return { status: false, message: `Paystack responded with an unexpected status ${response.status}.` };
  }

  return {
    status: Boolean(json.status) && Boolean(json.data?.access_code),
    message: json.message ?? "Paystack could not initialize this transaction.",
    data: json.data,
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
