export const PAYMENT_METHODS = ["COD", "UPI", "CARD"] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_OPTIONS: {
  value: PaymentMethod;
  label: string;
  description: string;
  badge: string;
}[] = [
  {
    value: "COD",
    label: "Cash on delivery",
    description: "Pay in cash when your order arrives.",
    badge: "CASH",
  },
  {
    value: "UPI",
    label: "UPI",
    description: "Enter your UPI ID or linked mobile number.",
    badge: "UPI",
  },
  {
    value: "CARD",
    label: "Credit or debit card",
    description: "Enter a card name and a four-digit reference.",
    badge: "CARD",
  },
];

export function getPaymentMethodDisplay(method: PaymentMethod) {
  if (method === "COD") return "Cash on delivery";
  if (method === "UPI") return "UPI";
  return "Card";
}