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

export const openPaystackCheckout = async (config: PaystackCheckoutConfig) => {
  // Ensure form exists (Paystack Inline requires this) - we keep for safety but not needed for redirect
  createPaystackForm();

  // Validate amount (must be positive integer in cents)
  const amountInCents = Math.round(config.amount);
  if (amountInCents <= 0) {
    throw new Error("Invalid amount. Please ensure the amount is greater than 0.");
  }

  // Validate public key format
  if (!config.publicKey || !config.publicKey.startsWith("pk_")) {
    throw new Error("Invalid Paystack public key. Must start with 'pk_test_' or 'pk_live_'");
  }

  // Prevent using live key on localhost (common cause of 400)
  const hostname = window.location.hostname.toLowerCase();
  const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.');
  if (isLocalhost && config.publicKey.startsWith('pk_live_')) {
    throw new Error("Live Paystack key cannot be used on localhost. Use a test key (pk_test_) for local development.");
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

  // Check for common issues before calling Paystack
  if (config.currency === "USD" && config.publicKey.startsWith("pk_live_")) {
    console.warn("⚠️ Using LIVE key with USD currency. Ensure your Paystack account supports USD and domain is whitelisted.");
  }
  if (amountInCents < 50) {
    console.warn("⚠️ Amount may be too low for Paystack (minimum ~50 kobo / 0.50 NGN equivalent)");
  }

  // Build Paystack Standard Checkout URL
  const baseUrl = "https://paystack.com/pay";
  const params = new URLSearchParams();
  params.append('key', config.publicKey);
  params.append('email', config.email);
  params.append('amount', amountInCents.toString());
  params.append('currency', config.currency);
  params.append('ref', config.reference);
  // Metadata as JSON string
  if (config.metadata) {
    params.append('metadata', JSON.stringify(config.metadata));
  }
  // No redirect_url; Paystack will redirect back to the current page after payment
  const url = `${baseUrl}?${params.toString()}`;
  console.log("Redirecting to Paystack Standard Checkout:", url);
  window.location.href = url;
}
