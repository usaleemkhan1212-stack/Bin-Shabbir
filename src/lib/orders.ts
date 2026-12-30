/**
 * WhatsApp orders: validation, pricing and the message itself.
 *
 * Checkout turns the bag and the customer's details into one written message
 * and opens it in WhatsApp, addressed to the house. The customer presses Send.
 * They can edit the text first, so the house should check totals against
 * `src/data/prices.ts` when confirming.
 */

import { BRAND } from "~/data/brand";
import { SIZE_LABEL } from "~/data/prices";
import { priceLines, sanitizeLines, totalsOf, type PricedLine } from "~/lib/cart-lines";
import { formatRupees } from "~/lib/money";

export const MAX_ITEMS_PER_ORDER = 30;

export type CustomerDetails = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  notes: string;
};

export type OrderRequest = CustomerDetails & { lines: unknown };

export type FieldErrors = Partial<Record<keyof CustomerDetails | "lines", string>>;

export type Order = {
  number: string;
  customer: CustomerDetails;
  lines: { handle: string; name: string; size: string; quantity: number; unitPrice: number; lineTotal: number }[];
  itemCount: number;
  subtotal: number;
  delivery: number;
  /** Subtotal plus delivery. */
  total: number;
  currency: "PKR";
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Pakistani mobile numbers: 03XX XXXXXXX, or the same with +92 / 92. */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, "");
  const match = /^(?:\+?92|0)(3\d{9})$/.exec(digits);
  return match ? `+92${match[1]}` : null;
}

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";

export function validateOrder(
  input: Partial<OrderRequest>,
): { ok: true; customer: CustomerDetails; lines: PricedLine[] } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};

  const customer: CustomerDetails = {
    name: text(input.name, 80),
    phone: text(input.phone, 24),
    email: text(input.email, 120),
    address: text(input.address, 300),
    city: text(input.city, 60),
    notes: text(input.notes, 500),
  };

  if (customer.name.length < 2) errors.name = "Please enter your full name.";

  const phone = normalizePhone(customer.phone);
  if (!phone) errors.phone = "Enter a mobile number like 0300 1234567.";
  else customer.phone = phone;

  if (customer.email && !EMAIL.test(customer.email)) errors.email = "That email does not look right.";
  if (customer.city.length < 2) errors.city = "Please tell us your city.";
  if (customer.address.length < 10) errors.address = "Please enter your full delivery address.";

  const lines = priceLines(sanitizeLines(input.lines));
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  if (lines.length === 0) errors.lines = "Your bag is empty.";
  else if (itemCount > MAX_ITEMS_PER_ORDER)
    errors.lines = `Orders are limited to ${MAX_ITEMS_PER_ORDER} bottles. For more, please contact us.`;

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, customer, lines };
}

/** BS-261225-7KQ4: date, then four characters that are hard to misread. */
export function orderNumber(date = new Date(), random: () => number = Math.random): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const stamp = date.toISOString().slice(2, 10).replaceAll("-", "");
  let suffix = "";
  for (let i = 0; i < 4; i += 1) suffix += alphabet[Math.floor(random() * alphabet.length)];
  return `BS-${stamp}-${suffix}`;
}

export function buildOrder(customer: CustomerDetails, lines: PricedLine[], number = orderNumber()): Order {
  return {
    number,
    customer,
    lines: lines.map((line) => ({
      handle: line.handle,
      name: line.fragrance.name,
      size: SIZE_LABEL,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      lineTotal: line.lineTotal,
    })),
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    ...totalsOf(lines, customer.city),
    currency: "PKR",
  };
}

/** The WhatsApp message. Asterisks are WhatsApp's own bold. */
export function orderText(order: Order): string {
  const { customer } = order;
  return [
    `*New order ${order.number}*`,
    "",
    ...order.lines.map(
      (line) => `${line.quantity} × ${line.name} (${line.size}) = ${formatRupees(line.lineTotal)}`,
    ),
    "",
    `Subtotal: ${formatRupees(order.subtotal)}`,
    `Delivery (${customer.city}): ${formatRupees(order.delivery)}`,
    `*Total: ${formatRupees(order.total)}*`,
    "",
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    ...(customer.email ? [`Email: ${customer.email}`] : []),
    `Address: ${customer.address}`,
    `City: ${customer.city}`,
    ...(customer.notes ? [`Notes: ${customer.notes}`] : []),
  ].join("\n");
}

/** A chat with the house, with a message already typed when one is given. */
export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${BRAND.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
