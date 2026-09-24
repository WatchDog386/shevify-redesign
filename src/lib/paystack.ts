import { getBackendBaseUrl } from "./backend";

type PaystackCheckoutConfig = {
  email: string;
  amount: number;
  currency: string;
  reference: string;
  plan?: string;
  metadata?: Record<string, unknown>;
  onSuccess: (reference: string) => void | Promise<void>;
  onClose?: () => void;
  publicKey?: string;
  accessCode?: string;
};

type PaystackTransactionResult = { reference?: string; trxref?: string; status?: string };

type PaystackPopInstance = {
  resumeTransaction: (
    accessCode: string,
    callbacks?: {
      onSuccess?: (transaction: PaystackTransactionResult) => void;
      onCancel?: () => void;
      onError?: (error: { message?: string }) => void;
    },
  ) => unknown;
};

declare global {
  interface Window {
    PaystackPop?: new () => PaystackPopInstance;
  }
}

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

const PAYSTACK_SCRIPT_SRC = "https://js.paystack.co/v2/inline.js";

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

export const initializePaystackTransaction = async (params: {
  email: string;
  amount: number;
  currency?: string;
  plan?: string;
  reference?: string;
  metadata?: Record<string, unknown>;
}): Promise<{ accessCode: string; reference: string; authorizationUrl: string }> => {
  // Use the same backend URL as every other API call (VITE_BACKEND_URL).
  // VITE_API_BASE_URL is still honoured for older deployments.
  const legacyBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/$/, "") ?? "";
  const apiBase = getBackendBaseUrl() || legacyBase;

  let response: Response;
  try {
    response = await fetch(`${apiBase}/api/payments/initialize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
  } catch {
    throw new Error("Could not reach the payment server. Please check your connection and try again.");
  }

  const isJson = (response.headers.get("content-type") ?? "").includes("application/json");
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!data) {
    throw new Error(
      `The payment server returned an unexpected response (status ${response.status}). ` +
        "Check that VITE_BACKEND_URL points at the Shevify backend.",
    );
  }

  if (!response.ok || !data.access_code) {
    throw new Error(data.message || "Failed to initialize Paystack transaction");
  }

  return {
    accessCode: data.access_code,
    reference: data.reference,
    authorizationUrl: data.authorization_url,
  };
};

/**
 * Opens Paystack's checkout for a transaction that was already initialized
 * server-side. Resolves once the popup is shown; `onSuccess` / `onClose`
 * fire later when the customer finishes or dismisses it.
 */
export const openPaystackCheckout = async (config: PaystackCheckoutConfig) => {
  if (!config.accessCode) {
    throw new Error("Missing Paystack access code. Initialize the transaction on the server first.");
  }

  await ensurePaystackScript();

  const PaystackPop = window.PaystackPop;
  if (typeof PaystackPop !== "function") {
    throw new Error("Paystack checkout is unavailable. Please refresh and try again.");
  }

  const popup = new PaystackPop();
  popup.resumeTransaction(config.accessCode, {
    onSuccess: (transaction) => {
      const reference = transaction?.reference ?? transaction?.trxref ?? config.reference;
      Promise.resolve(config.onSuccess(reference)).catch((error) => {
        console.error("Error in Paystack onSuccess handler:", error);
      });
    },
    onCancel: () => {
      config.onClose?.();
    },
    onError: (error) => {
      console.error("Paystack checkout error:", error);
    },
  });
};
