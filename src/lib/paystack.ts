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
      const existingScript = document.querySelector<HTMLScriptElement>('script[data-paystack-inline="true"]');

      if (existingScript) {
        existingScript.addEventListener("load", () => resolve(), { once: true });
        existingScript.addEventListener("error", () => reject(new Error("Unable to load Paystack checkout")), { once: true });
        return;
      }

      const script = document.createElement("script");
      script.src = "https://js.paystack.co/v1/inline.js";
      script.async = true;
      script.dataset.paystackInline = "true";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Unable to load Paystack checkout"));
      document.head.appendChild(script);
    });
  }

  return paystackScriptPromise;
};

export const openPaystackCheckout = async (config: PaystackCheckoutConfig) => {
  await ensurePaystackScript();

  if (!window.PaystackPop) {
    throw new Error("Paystack checkout is unavailable.");
  }

  const checkout = window.PaystackPop.setup({
    key: config.publicKey,
    email: config.email,
    amount: config.amount,
    currency: config.currency,
    ref: config.reference,
    metadata: config.metadata ?? {},
    callback: async (response: { reference?: string }) => {
      await config.onSuccess(response.reference ?? config.reference);
    },
    onClose: () => {
      config.onClose?.();
    },
  });

  checkout.openIframe();
};
