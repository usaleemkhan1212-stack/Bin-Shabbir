import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { orderText, type Order } from "~/lib/orders";

/**
 * Getting an order to the house.
 *
 * Every channel that is configured is used; the order counts as placed when
 * at least one of them accepted it.
 *
 * - Email via Resend: `RESEND_API_KEY` and `ORDER_EMAIL_TO`
 *   (`ORDER_EMAIL_FROM` optional; it must be a sender Resend has verified).
 * - Webhook: `ORDER_WEBHOOK_URL` receives the order as JSON (Google Sheets
 *   via Apps Script, Zapier, Make, Slack, your own system…).
 * - Local file: in development, or when `SAVE_ORDERS_TO_DISK=1`, each order
 *   is also written to `orders/<number>.json`. Hosts such as Vercel have no
 *   lasting disk, so do not rely on this in production.
 *
 * With nothing configured in production the order is refused, so a customer
 * is never told an order was placed when nobody will see it.
 */

export type DeliveryResult = { delivered: boolean; channels: string[] };

async function sendEmail(order: Order): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_EMAIL_TO;
  if (!key || !to) return false;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: process.env.ORDER_EMAIL_FROM ?? "Bin Shabbir Orders <onboarding@resend.dev>",
      to: to.split(",").map((address) => address.trim()),
      reply_to: order.customer.email || undefined,
      subject: `New order ${order.number} — Rs ${order.total.toLocaleString("en-PK")} COD`,
      text: orderText(order),
    }),
  });
  if (!response.ok) console.error(`Order email failed: ${response.status} ${await response.text()}`);
  return response.ok;
}

async function sendWebhook(order: Order): Promise<boolean> {
  const url = process.env.ORDER_WEBHOOK_URL;
  if (!url) return false;
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...order, summary: orderText(order) }),
  });
  if (!response.ok) console.error(`Order webhook failed: ${response.status}`);
  return response.ok;
}

async function saveFile(order: Order): Promise<boolean> {
  if (process.env.NODE_ENV === "production" && process.env.SAVE_ORDERS_TO_DISK !== "1") return false;
  const folder = path.join(process.cwd(), "orders");
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, `${order.number}.json`), JSON.stringify(order, null, 2));
  return true;
}

export async function deliverOrder(order: Order): Promise<DeliveryResult> {
  const attempts: [string, () => Promise<boolean>][] = [
    ["email", () => sendEmail(order)],
    ["webhook", () => sendWebhook(order)],
    ["file", () => saveFile(order)],
  ];

  const channels: string[] = [];
  for (const [name, attempt] of attempts) {
    try {
      if (await attempt()) channels.push(name);
    } catch (error) {
      console.error(`Order delivery via ${name} failed`, error);
    }
  }

  console.info(`Order ${order.number}: ${channels.length ? channels.join(", ") : "NOT DELIVERED"}`);
  return { delivered: channels.length > 0, channels };
}
