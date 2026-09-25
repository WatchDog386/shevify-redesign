/**
 * Prices on the site are in USD, but Paystack charges in KES so payments settle
 * into the business KES account. Paystack charges exactly the amount we send,
 * so the USD price is converted here with a rate we control.
 *
 * Override with VITE_USD_TO_KES_RATE (e.g. "129.5") in Vercel; redeploy after
 * changing it.
 */
export const CHARGE_CURRENCY = "KES";

const DEFAULT_USD_TO_KES_RATE = 129;

const parsedRate = Number.parseFloat(String(import.meta.env.VITE_USD_TO_KES_RATE ?? ""));

export const USD_TO_KES_RATE = Number.isFinite(parsedRate) && parsedRate > 0 ? parsedRate : DEFAULT_USD_TO_KES_RATE;

/** Whole Kenyan shillings for a USD amount, rounded to the nearest shilling. */
export const usdToKes = (usdAmount: number): number => Math.round(usdAmount * USD_TO_KES_RATE);

/** Paystack wants the smallest unit (cents), for KES too. */
export const usdToChargeSubunits = (usdAmount: number): number => usdToKes(usdAmount) * 100;

export const formatKes = (kesAmount: number): string => `KES ${kesAmount.toLocaleString("en-KE")}`;
