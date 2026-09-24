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

declare global {
  interface Window {
    PaystackPop?: {
      setup: (config: Record<string, unknown>) => { openIframe: () => void };
    };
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
        // Give Paystack time to initialize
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

export const initializePaystackTransaction = async (params: {
  email: string;
  amount: number;
  currency?: string;
  plan?: string;
  reference?: string;
  metadata?: Record<string, unknown>;
}): Promise<{ accessCode: string; reference: string; authorizationUrl: string }> => {
  const apiBase = import.meta.env.VITE_API_BASE_URL ?? "";
  const response = await fetch(`${apiBase}/api/payments/initialize`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const data = await response.json();
  if (!response.ok || !data.access_code) {
    throw new Error(data.message || "Failed to initialize Paystack transaction");
  }

  return {
    accessCode: data.access_code,
    reference: data.reference,
    authorizationUrl: data.authorization_url,
  };
};

export const openPaystackCheckout = async (config: PaystackCheckoutConfig) => {
  // Ensure form exists (Paystack Inline requires this)
  createPaystackForm();

  await ensurePaystackScript();

  if (!window.PaystackPop) {
    throw new Error("Paystack checkout is unavailable. Please refresh and try again.");
  }

  // Validate amount (must be positive integer in cents)
  const amountInCents = Math.round(config.amount);
  if (!Number.isInteger(amountInCents) || amountInCents <= 0) {
    throw new Error(`Invalid amount. Amount must be a positive integer in cents. Received: ${config.amount} (${amountInCents} cents)`);
  }

  if (
    !config.reference ||
    config.reference.length > PAYSTACK_REFERENCE_MAX_LENGTH ||
    !PAYSTACK_REFERENCE_PATTERN.test(config.reference)
  ) {
    throw new Error(
      "Invalid Paystack reference. Use only letters, numbers, hyphens, periods, and equals signs.",
    );
  }

  // Validate: either publicKey or accessCode must be provided
  const useAccessCode = !!config.accessCode;
  if (!useAccessCode) {
    if (!config.publicKey || !config.publicKey.startsWith("pk_")) {
      throw new Error("Invalid Paystack public key. Must start with 'pk_test_' or 'pk_live_'");
    }

    // Prevent using live key on localhost (common cause of 400)
    const hostname = window.location.hostname.toLowerCase();
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.');
    const isProductionDomain = hostname === 'shevify.com' || hostname === 'www.shevify.com';
    if (isLocalhost && !isProductionDomain && config.publicKey.startsWith('pk_live_')) {
      throw new Error("Live Paystack key cannot be used on localhost. Use a test key (pk_test_) for local development.");
    }
  }

  // Log checkout configuration for debugging
  console.log("Paystack checkout configuration:", {
    email: config.email,
    amount: amountInCents,
    currency: config.currency,
    plan: config.plan,
    reference: config.reference,
    useAccessCode,
    keyPrefix: config.publicKey?.substring(0, 8),
    keyType: config.publicKey?.startsWith("pk_live_") ? "live" : config.publicKey?.startsWith("pk_test_") ? "test" : "access_code",
    metadata: config.metadata,
  });

  // Check for common issues before calling Paystack
  if (config.currency === "USD" && config.publicKey?.startsWith("pk_live_")) {
    console.warn("⚠️ Using LIVE key with USD currency. Ensure your Paystack account supports USD and domain is whitelisted.");
  }
  if (amountInCents < 50) {
    console.warn("⚠️ Amount may be too low for Paystack (minimum ~$0.50 USD)");
  }

  const checkoutConfig = {
    ...(useAccessCode ? { access_code: config.accessCode } : { key: config.publicKey }),
    email: config.email,
    amount: amountInCents,
    currency: config.currency,
    ref: config.reference,
    ...(config.plan ? { plan: config.plan } : {}),
    metadata: config.metadata ?? {},
    callback: (response: { reference?: string }) => {
      const reference = response.reference ?? config.reference;
      console.log("Paystack callback received:", reference);
      config.onSuccess(reference).catch((error) => {
        console.error("Error in onSuccess handler:", error);
      });
    },
    onClose: () => {
      console.log("Paystack checkout closed by user");
      config.onClose?.();
    },
  };

  // Wrap in Promise to catch async errors from Paystack inline.js
  return new Promise<void>((resolve, reject) => {
    try {
      const checkout = window.PaystackPop!.setup(checkoutConfig);
      
      // The error often happens async after openIframe, so we use a timeout to catch it
      const originalOpenIframe = checkout.openIframe;
      checkout.openIframe = () => {
        try {
          originalOpenIframe.call(checkout);
        } catch (syncError) {
          console.error("PAYSTACK SYNC ERROR:", syncError);
          reject(syncError);
        }
      };
      
      checkout.openIframe();
      
      // Give Paystack time to make the initial request and surface any immediate errors
      setTimeout(() => resolve(), 1000);
    } catch (error) {
      // Enhanced error logging for Paystack 400 errors
      console.error("PAYSTACK FULL ERROR:", error);
      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as { response?: { data?: unknown; status?: number } };
        console.error("PAYSTACK RESPONSE:", axiosError.response?.data);
        console.error("PAYSTACK STATUS:", axiosError.response?.status);
      }
      const message = error instanceof Error ? error.message : "Failed to open checkout";
      reject(new Error(`Paystack checkout error: ${message}`));
    }
  });
};
