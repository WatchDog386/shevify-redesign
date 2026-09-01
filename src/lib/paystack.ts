type PaystackCheckoutConfig = {
  publicKey: string;
  email: string;
  /** Amount in the smallest currency unit (kobo/cents). */
  amount: number;
  currency: string;
  reference: string;
  metadata?: Record<string, unknown>;
  onSuccess: (reference: string) => void | Promise<void>;
  onClose?: () => void;
};

export const openPaystackCheckout = async (config: PaystackCheckoutConfig) => {
  const amountInCents = Math.round(config.amount);
  if (!Number.isInteger(amountInCents) || amountInCents <= 0) {
    throw new Error(`Invalid amount. Amount must be a positive integer in smallest currency unit. Received: ${config.amount} (${amountInCents} cents)`);
  }

  if (!config.email || !config.email.includes("@")) {
    throw new Error("A valid customer email is required to start checkout.");
  }

  const currency = (config.currency || "USD").toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new Error(`Invalid currency: ${config.currency}`);
  }

  if (!config.publicKey || !config.publicKey.startsWith("pk_")) {
    throw new Error("Invalid Paystack public key. Must start with 'pk_test_' or 'pk_live_'");
  }

  console.log("Redirecting to Paystack Standard Checkout:", {
    email: config.email,
    amount: amountInCents,
    currency,
    reference: config.reference,
    publicKeyPrefix: config.publicKey.substring(0, 8),
  });

  // Standard redirect checkout — avoids inline iframe, request_inline 400, and CORS issues entirely.
  const params = new URLSearchParams();
  params.append("key", config.publicKey);
  params.append("email", config.email);
  params.append("amount", amountInCents.toString());
  params.append("currency", currency);
  params.append("ref", config.reference);
  if (config.metadata) {
    params.append("metadata", JSON.stringify(config.metadata));
  }
  const url = `https://paystack.com/pay/${params.toString()}`;
  console.log("Paystack redirect URL:", url);
  window.location.href = url;
};