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
  // Ensure a form exists (Paystack Inline requires this).
  createPaystackForm();

  await ensurePaystackScript();

  if (!window.PaystackPop) {
    throw new Error("Paystack checkout is unavailable. Please refresh and try again.");
  }

  // Validate amount (must be positive integer in cents)
  const amountInCents = Math.round(config.amount);
  if (!Number.isInteger(amountInCents) || amountInCents <= 0) {
    throw new Error(`Invalid amount. Amount must be a positive integer in smallest currency unit. Received: ${config.amount} (${amountInCents} cents)`);
  }

  // Validate public key format
  if (!config.publicKey || !config.publicKey.startsWith("pk_")) {
    throw new Error("Invalid Paystack public key. Must start with 'pk_test_' or 'pk_live_'");
  }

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

  // Temporarily intercept XHR to capture the exact Paystack request_inline
  // 400 response body so we can pinpoint why Paystack rejects the request.
  const originalXhrSend = XMLHttpRequest.prototype.send;
  let xhrIntercepted = false;
  XMLHttpRequest.prototype.send = function (this: XMLHttpRequest, body?: Document | XMLHttpRequestBodyInit | null) {
    const url = (this as { url?: string }).url ?? "";
    if (url.includes("paystack.co") && !xhrIntercepted) {
      xhrIntercepted = true;
      this.addEventListener("load", () => {
        console.error("[Paystack Debug] XHR status:", this.status);
        console.error("[Paystack Debug] XHR response:", this.response);
        setTimeout(() => {
          XMLHttpRequest.prototype.send = originalXhrSend;
        }, 1000);
      });
      this.addEventListener("error", () => {
        console.error("[Paystack Debug] XHR network error:", this.statusText);
        setTimeout(() => {
          XMLHttpRequest.prototype.send = originalXhrSend;
        }, 1000);
      });
    }
    return originalXhrSend.call(this, body);
  };

  const checkoutConfig = {
    key: config.publicKey,
    email: config.email,
    amount: amountInCents,
    currency: config.currency,
    ref: config.reference,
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

  return new Promise<void>((resolve, reject) => {
    try {
      const checkout = window.PaystackPop!.setup(checkoutConfig);
      checkout.openIframe();
      setTimeout(() => resolve(), 1000);
    } catch (error) {
      console.error("PAYSTACK FULL ERROR:", error);
      const message = error instanceof Error ? error.message : "Failed to open checkout";
      reject(new Error(`Paystack checkout error: ${message}`));
    }
  });
};