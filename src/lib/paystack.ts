import { getBackendBaseUrl } from "@/lib/backend";

type PaystackCheckoutConfig = {
  /**
   * Legacy client-side public key. No longer required — transactions are
   * initialized server-side with the secret key. Kept for compatibility
   * with existing call sites.
   */
  publicKey?: string;
  email: string;
  /** Amount in the smallest currency unit (kobo/cents). */
  amount: number;
  currency: string;
  reference?: string;
  metadata?: Record<string, unknown>;
  onSuccess: (reference: string) => void | Promise<void>;
  onClose?: () => void;
};

declare global {
  interface Window {
    PaystackPop?: {
      setup: (config: Record<string, unknown>) => { openIframe: () => void };
    };
  }
}

let paystackScriptPromise: Promise<void> | null = null;

const ensurePaystackScript = () => {
  if (window.PaystackPop) {
    return Promise.resolve();
  }

  if (!paystackScriptPromise) {
    paystackScriptPromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector<HTMLScriptElement>('script[src*="paystack"]');

      if (existingScript && existingScript.readyState === "loaded") {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src = "https://js.paystack.co/v1/inline.js";
      script.type = "text/javascript";
      script.async = true;

      script.onload = () => {
        setTimeout(() => {
          if (window.PaystackPop) {
            resolve();
          } else {
            reject(new Error("Paystack failed to initialize"));
          }
        }, 100);
      };

      script.onerror = () => reject(new Error("Unable to load Paystack checkout script"));

      document.body.appendChild(script);
    });
  }

  return paystackScriptPromise;
};

const createPaystackForm = (): HTMLFormElement => {
  let form = document.querySelector<HTMLFormElement>("#paystack-form");
  if (!form) {
    form = document.createElement("form");
    form.id = "paystack-form";
    form.style.display = "none";
    document.body.appendChild(form);
  }
  return form;
};

type InitializeResponse = {
  message?: string;
  reference?: string;
  access_code?: string;
  authorization_url?: string;
};

/**
 * Creates the transaction via the backend "pass-through" initialize endpoint.
 * This must be called before PaystackPop.setup() so the inline SDK only ever
 * works with a pre-issued `access_code`.
 *
 * Without this, the SDK calls `api.paystack.co/checkout/request_inline` from
 * the browser, which rejects valid requests with a bare 400 and no usable
 * explanation.
 */
const initializeTransaction = async (payload: {
  email: string;
  amount: number;
  currency: string;
  reference?: string;
  metadata?: Record<string, unknown>;
}): Promise<InitializeResponse> => {
  if (!getBackendBaseUrl()) {
    throw new Error(
      "Paystack initialization is not configured. Set VITE_BACKEND_URL and start the backend (npm run dev:full), then try again.",
    );
  }

  const response = await fetch(`${getBackendBaseUrl()}/api/payments/initialize`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: payload.email,
      amount: payload.amount,
      currency: payload.currency,
      reference: payload.reference,
      metadata: payload.metadata ?? {},
    }),
  });

  let body: InitializeResponse | null = null;
  try {
    body = (await response.json()) as InitializeResponse;
  } catch {
    // Non-JSON response (e.g. network/proxy error) — fall through below.
  }

  if (!response.ok || !body?.access_code) {
    const message =
      body?.message || (response.ok ? "Paystack did not return an access code." : `Paystack initialization failed with status ${response.status}.`);
    throw new Error(message);
  }

  return body;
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

  // Ensure a form exists (Paystack Inline requires this).
  createPaystackForm();

  console.log("Initializing Paystack transaction:", {
    email: config.email,
    amount: amountInCents,
    currency,
    reference: config.reference,
    hasMetadata: !!config.metadata,
  });

  // Server-side initialization (secret key) — never the browser request_inline
  // path, which is what returns the 400.
  const { access_code: accessCode, reference, message } = await initializeTransaction({
    email: config.email,
    amount: amountInCents,
    currency,
    reference: config.reference,
    metadata: config.metadata,
  });

  if (!accessCode) {
    throw new Error(message ?? "Paystack did not return an access code. Please try again.");
  }

  await ensurePaystackScript();

  if (!window.PaystackPop) {
    throw new Error("Paystack checkout is unavailable. Please refresh and try again.");
  }

  const callbackReference = reference ?? config.reference;

  return new Promise<void>((resolve, reject) => {
    try {
      const checkout = window.PaystackPop!.setup({
        access_code: accessCode,
        callback: (response: { reference?: string }) => {
          const ref = response.reference ?? callbackReference;
          console.log("Paystack callback received:", ref);
          config.onSuccess(ref).catch((error) => {
            console.error("Error in onSuccess handler:", error);
          });
        },
        onClose: () => {
          console.log("Paystack checkout closed by user");
          config.onClose?.();
        },
      });
      checkout.openIframe();
      resolve();
    } catch (error) {
      console.error("PAYSTACK FULL ERROR:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to open checkout";
      reject(new Error(`Paystack checkout error: ${errorMessage}`));
    }
  });
};
