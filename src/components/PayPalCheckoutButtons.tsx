import { useEffect, useRef } from "react";
import { getPayPalClientId, loadPayPalSdk, type PayPalButtonsOptions } from "@/lib/paypal";

type PayPalCheckoutButtonsProps = {
  createOrder: PayPalButtonsOptions["createOrder"];
  onApprove: PayPalButtonsOptions["onApprove"];
  onCancel?: PayPalButtonsOptions["onCancel"];
  onError: PayPalButtonsOptions["onError"];
};

const PayPalCheckoutButtons = ({ createOrder, onApprove, onCancel, onError }: PayPalCheckoutButtonsProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const callbacksRef = useRef({ createOrder, onApprove, onCancel, onError });

  useEffect(() => {
    callbacksRef.current = { createOrder, onApprove, onCancel, onError };
  }, [createOrder, onApprove, onCancel, onError]);

  useEffect(() => {
    const clientId = getPayPalClientId();
    const container = containerRef.current;
    if (!clientId || !container) return;

    let disposed = false;
    let buttons: ReturnType<NonNullable<typeof window.paypal>["Buttons"]> | null = null;

    void loadPayPalSdk(clientId)
      .then(async () => {
        if (disposed || !window.paypal) return;
        buttons = window.paypal.Buttons({
          style: { layout: "vertical", color: "gold", shape: "rect", label: "paypal", height: 48 },
          createOrder: () => callbacksRef.current.createOrder(),
          onApprove: (approval) => callbacksRef.current.onApprove(approval),
          onCancel: () => callbacksRef.current.onCancel?.(),
          onError: (error) => callbacksRef.current.onError(error),
        });
        await buttons.render(container);
      })
      .catch((error: unknown) => {
        if (!disposed) callbacksRef.current.onError(error);
      });

    return () => {
      disposed = true;
      if (buttons?.close) void buttons.close();
      container.replaceChildren();
    };
  }, []);

  if (!getPayPalClientId()) {
    return (
      <p className="rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-sm text-amber-100/80">
        PayPal checkout is not configured yet. Add the PayPal client ID to the app environment.
      </p>
    );
  }

  return <div ref={containerRef} className="min-h-12 w-full max-w-[420px]" aria-label="PayPal checkout" />;
};

export default PayPalCheckoutButtons;
