type PaystackCheckoutConfig = {
  publicKey: string;
  email: string;
  amount: number;
  currency: string;
  reference: string;
  metadata?: Record<string, unknown>;
  onSuccess: (reference: string) => void | Promise<void>;
  onClose?: () => void;
};

export const openPaystackCheckout = async (config: PaystackCheckoutConfig) => {
  // Validate amount (must be positive integer in cents)
  const amountInCents = Math.round(config.amount);
  if (!Number.isInteger(amountInCents) || amountInCents <= 0) {
    throw new Error(`Invalid amount. Amount must be a positive integer in smallest currency unit. Received: ${config.amount} (${amountInCents} cents)`);
  }

  // Validate public key format
  if (!config.publicKey || !config.publicKey.startsWith("pk_")) {
    throw new Error("Invalid Paystack public key. Must start with 'pk_test_' or 'pk_live_'");
  }

  // Log checkout configuration for debugging (excluding sensitive key)
  console.log("Paystack checkout configuration:", {
    email: config.email,
    amount: amountInCents,
    currency: config.currency,
    reference: config.reference,
    keyPresent: !!config.publicKey,
    keyPrefix: config.publicKey?.substring(0, 8),
    keyType: config.publicKey?.startsWith("pk_live_") ? "live" : "test",
    metadata: config.metadata,
  });

  // Build Paystack Standard Checkout URL (avoids the inline request_inline
  // 400 errors and works reliably for live keys on a configured domain).
  const baseUrl = "https://paystack.com/pay";
  const params = new URLSearchParams();
  params.append('key', config.publicKey);
  params.append('email', config.email);
  params.append('amount', amountInCents.toString());
  params.append('currency', config.currency);
  params.append('ref', config.reference);
  if (config.metadata) {
    params.append('metadata', JSON.stringify(config.metadata));
  }
  const url = `${baseUrl}?${params.toString()}`;
  console.log("Redirecting to Paystack Standard Checkout:", url);
  window.location.href = url;
};
