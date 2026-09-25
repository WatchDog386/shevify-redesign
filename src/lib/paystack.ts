type PaystackCheckoutConfig = {
  publicKey: string;
  email: string;
  /** Amount in the smallest currency unit (cents). */
  amount: number;
  currency: string;
  reference: string;
  /** Paystack plan code (PLN_...) for recurring subscriptions. */
  plan?: string;
  metadata?: Record<string, unknown>;
  onSuccess: (reference: string) => void | Promise<void>;
  onClose?: () => void;
};

type PaystackTransactionResult = { reference?: string; trxref?: string; status?: string };

type PaystackPopInstance = {
  newTransaction: (options: Record<string, unknown>) => unknown;
};

declare global {
  interface Window {
    PaystackPop?: new () => PaystackPopInstance;
  }
}

const PAYSTACK_SCRIPT_SRC = "https://js.paystack.co/v2/inline.js";

let paystackScriptPromise: Promise<void> | null = null;

// Paystack accepts only letters, numbers, hyphens, periods, and equals signs
// in a transaction reference. In particular, underscores cause its inline
// checkout endpoint to reject the request with a 400 response.
const PAYSTACK_REFERENCE_PATTERN = /^[A-Za-z0-9.=-]+$/;
const PAYSTACK_REFERENCE_MAX_LENGTH = 220;

export const createPaystackReference = (...parts: Array<string | number>): string => {
  const reference = parts
    .map((part) => String(part).trim().replace(/[^A-Za-z0-9.=-]+/g, "-"))
    .filter(Boolean)
    .join("-")
    .slice(0, PAYSTACK_REFERENCE_MAX_LENGTH);

  if (!reference || !PAYSTACK_REFERENCE_PATTERN.test(reference)) {
    throw new Error("Unable to create a valid Paystack transaction reference.");
  }

  return reference;
};

export const getPaystackPublicKey = (): string => {
  const key = (import.meta.env.VITE_PAYSTACK_PUBLIC_KEY as string | undefined)?.trim() ?? "";
  if (!key.startsWith("pk_")) {
    throw new Error("Paystack is not configured. Set VITE_PAYSTACK_PUBLIC_KEY to your pk_test_ or pk_live_ key.");
  }
  return key;
};

const ensurePaystackScript = () => {
  if (typeof window.PaystackPop === "function") {
    return Promise.resolve();
  }

  if (!paystackScriptPromise) {
    paystackScriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = PAYSTACK_SCRIPT_SRC;
      script.async = true;
      script.onload = () => {
        if (typeof window.PaystackPop === "function") {
          resolve();
        } else {
          reject(new Error("Paystack failed to initialize"));
        }
      };
      script.onerror = () => reject(new Error("Unable to load Paystack checkout script"));
      document.body.appendChild(script);
    }).catch((error) => {
      // Allow a later click to retry loading the script.
      paystackScriptPromise = null;
      throw error;
    });
  }

  return paystackScriptPromise;
};

/**
 * Opens Paystack's checkout popup directly from the browser with the public
 * key. No server is involved in starting the payment; the Supabase
 * `paystack-webhook` Edge Function confirms it afterwards.
 */
export const openPaystackCheckout = async (config: PaystackCheckoutConfig) => {
  const amount = Math.round(config.amount);
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error(`Invalid amount: ${config.amount}. Amount must be a positive number of cents.`);
  }

  if (
    !config.reference ||
    config.reference.length > PAYSTACK_REFERENCE_MAX_LENGTH ||
    !PAYSTACK_REFERENCE_PATTERN.test(config.reference)
  ) {
    throw new Error("Invalid Paystack reference. Use only letters, numbers, hyphens, periods, and equals signs.");
  }

  await ensurePaystackScript();

  const PaystackPop = window.PaystackPop;
  if (typeof PaystackPop !== "function") {
    throw new Error("Paystack checkout is unavailable. Please refresh and try again.");
  }

  new PaystackPop().newTransaction({
    key: config.publicKey,
    email: config.email,
    amount,
    currency: config.currency,
    reference: config.reference,
    ...(config.plan ? { planCode: config.plan } : {}),
    metadata: config.metadata ?? {},
    onSuccess: (transaction: PaystackTransactionResult) => {
      const reference = transaction?.reference ?? transaction?.trxref ?? config.reference;
      Promise.resolve(config.onSuccess(reference)).catch((error) => {
        console.error("Error in Paystack onSuccess handler:", error);
      });
    },
    onCancel: () => {
      config.onClose?.();
    },
    onError: (error: { message?: string }) => {
      console.error("Paystack checkout error:", error);
    },
  });
};
