export type PaymentCurrency = "USD" | "CRC";

export type WaitlistPaymentStatus = "pending" | "paid" | "failed" | "expired";

export type WaitlistPaymentOrder = {
  id: string;
  orderNumber: string;
  artistName: string;
  email: string;
  country: "CR" | "US";
  city: string | null;
  instagram: string | null;
  phone: string | null;
  note: string | null;
  meetingAt: string;
  referralCode: string | null;
  packageId: string;
  amount: number;
  currency: PaymentCurrency;
  status: WaitlistPaymentStatus;
  transactionId: string | null;
  authCode: string | null;
  responseCode: string | null;
  description: string | null;
  waitlistId: string | null;
  expiresAt: string;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
};

function randomHex4(): string {
  const bytes = new Uint8Array(2);
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    bytes[0] = Math.floor(Math.random() * 256);
    bytes[1] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

export function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase();
  return `GB-${ts}-${randomHex4()}`;
}

export function formatPaymentAmount(
  amount: number,
  currency: PaymentCurrency,
): string {
  const safeAmount = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const hasDecimals = Math.abs(safeAmount - Math.round(safeAmount)) >= 0.005;

  if (currency === "CRC") {
    const rounded = hasDecimals
      ? safeAmount.toFixed(2)
      : String(Math.round(safeAmount));
    const [whole, dec] = rounded.split(".");
    const withCommas = (whole ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return dec ? `₡${withCommas}.${dec}` : `₡${withCommas}`;
  }

  return hasDecimals ? `US$ ${safeAmount.toFixed(2)}` : `US$ ${Math.round(safeAmount)}`;
}
