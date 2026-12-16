import { supabase } from "@/lib/supabase";

export type PayPalApproval = { orderID: string };

export type PayPalPurchase = {
  mode: "subscription" | "custom" | "sample";
  plan_id: string;
  billing_cycle: "monthly" | "yearly";
  video_count?: number;
};

type PayPalCheckoutResponse = {
  orderId?: string;
  paid?: boolean;
  message?: string;
};

export type PayPalButtonsOptions = {
  createOrder: () => Promise<string>;
  onApprove: (approval: PayPalApproval) => Promise<void>;
  onCancel?: () => void;
  onError: (error: unknown) => void;
  style?: {
    layout?: "vertical" | "horizontal";
    color?: "gold" | "blue" | "silver" | "white" | "black";
    shape?: "rect" | "pill";
    label?: "paypal" | "checkout" | "buynow" | "pay";
    height?: number;
  };
};

type PayPalButtonsInstance = {
  render: (container: HTMLElement) => Promise<void> | void;
  close?: () => Promise<void> | void;
};

type PayPalSdk = {
  Buttons: (options: PayPalButtonsOptions) => PayPalButtonsInstance;
};

declare global {
  interface Window {
    paypal?: PayPalSdk;
  }
}

let sdkLoadPromise: Promise<void> | null = null;
let loadedClientId: string | null = null;

export const getPayPalClientId = (): string | null => {
  const clientId = (import.meta.env.VITE_PAYPAL_CLIENT_ID as string | undefined)?.trim();
  return clientId || null;
};

const invokePayPalCheckout = async (body: Record<string, unknown>): Promise<PayPalCheckoutResponse> => {
  if (!supabase) {
    throw new Error("Authentication is not configured. Supabase credentials are missing.");
  }

  const { data, error } = await supabase.functions.invoke("paypal-checkout", { body });
  if (error) {
    const response = error.context;
    if (response instanceof Response) {
      const payload = await response.clone().json().catch(() => null) as PayPalCheckoutResponse | null;
      if (payload?.message) throw new Error(payload.message);
    }
    throw new Error(error.message || "PayPal checkout failed.");
  }

  if (!data || typeof data !== "object") throw new Error("PayPal returned an invalid checkout response.");
  if (typeof (data as PayPalCheckoutResponse).message === "string") {
    throw new Error((data as PayPalCheckoutResponse).message);
  }
  return data as PayPalCheckoutResponse;
};

export const createPayPalOrder = async (purchase: PayPalPurchase): Promise<string> => {
  const result = await invokePayPalCheckout({ action: "create", purchase });
  if (typeof result.orderId !== "string" || !result.orderId) {
    throw new Error("PayPal did not return an order ID.");
  }
  return result.orderId;
};

export const capturePayPalOrder = async (orderId: string): Promise<void> => {
  const result = await invokePayPalCheckout({ action: "capture", orderId });
  if (result.paid !== true) throw new Error("PayPal could not confirm this payment.");
};

export const loadPayPalSdk = (clientId: string): Promise<void> => {
  if (typeof window.paypal?.Buttons === "function" && loadedClientId === clientId) {
    return Promise.resolve();
  }

  if (sdkLoadPromise && loadedClientId === clientId) return sdkLoadPromise;

  if (sdkLoadPromise && loadedClientId !== clientId) {
    return Promise.reject(new Error("PayPal was already initialized with a different client ID."));
  }

  loadedClientId = clientId;
  sdkLoadPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    const query = new URLSearchParams({
      "client-id": clientId,
      currency: "USD",
      intent: "capture",
      components: "buttons",
    });
    script.src = `https://www.paypal.com/sdk/js?${query.toString()}`;
    script.async = true;
    script.onload = () => {
      if (typeof window.paypal?.Buttons === "function") resolve();
      else reject(new Error("PayPal checkout failed to initialize."));
    };
    script.onerror = () => reject(new Error("Unable to load PayPal checkout."));
    document.head.appendChild(script);
  }).catch((error) => {
    sdkLoadPromise = null;
    loadedClientId = null;
    throw error;
  });

  return sdkLoadPromise;
};
