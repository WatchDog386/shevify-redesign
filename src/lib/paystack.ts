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
  // Ensure form exists (Paystack Inline requires this)
  createPaystackForm();

  await ensurePaystackScript();

  if (!window.PaystackPop) {
    throw new Error("Paystack checkout is unavailable. Please refresh and try again.");
  }

  // Validate amount (must be positive integer in cents)
  const amountInCents = Math.round(config.amount);
  if (amountInCents <= 0) {
    throw new Error("Invalid amount. Please ensure the amount is greater than 0.");
  }

  // Log checkout configuration for debugging (excluding sensitive key)
  console.log("Paystack checkout configuration:", {
    email: config.email,
    amount: amountInCents,
    currency: config.currency,
    reference: config.reference,
    keyPresent: !!config.publicKey,
    keyPrefix: config.publicKey?.substring(0, 8),
    metadata: config.metadata,
  });

  const checkoutConfig = {
    key: config.publicKey,
    email: config.email,
    amount: amountInCents,
    currency: config.currency,
    ref: config.reference,
    metadata: config.metadata ?? {},
    callback: (response: { reference?: string }) => {
      // Call the success handler asynchronously without awaiting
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

  try {
    const checkout = window.PaystackPop.setup(checkoutConfig);
    checkout.openIframe();
  } catch (error) {
    // Enhanced error logging for Paystack 400 errors
    console.error("PAYSTACK FULL ERROR:", error);
    if (error && typeof error === "object" && "response" in error) {
      const axiosError = error as { response?: { data?: unknown; status?: number } };
      console.error("PAYSTACK RESPONSE:", axiosError.response?.data);
      console.error("PAYSTACK STATUS:", axiosError.response?.status);
    }
    const message = error instanceof Error ? error.message : "Failed to open checkout";
    throw new Error(`Paystack checkout error: ${message}`);
  }
};
