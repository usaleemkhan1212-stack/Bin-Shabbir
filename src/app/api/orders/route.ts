import { NextResponse } from "next/server";

import { deliverOrder } from "~/lib/order-delivery";
import { buildOrder, validateOrder, type OrderRequest } from "~/lib/orders";

export async function POST(request: Request) {
  let body: Partial<OrderRequest>;
  try {
    body = (await request.json()) as Partial<OrderRequest>;
  } catch {
    return NextResponse.json({ ok: false, message: "That request could not be read." }, { status: 400 });
  }

  // A hidden field people never see; bots fill it in.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return NextResponse.json({ ok: false, message: "That request could not be read." }, { status: 400 });
  }

  const result = validateOrder(body);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: "Please check the highlighted fields.", errors: result.errors },
      { status: 422 },
    );
  }

  const order = buildOrder(result.customer, result.lines);
  const delivery = await deliverOrder(order);

  if (!delivery.delivered) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "We could not place your order just now. Please try again shortly, or message us on Instagram.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json({
    ok: true,
    order: {
      number: order.number,
      subtotal: order.subtotal,
      delivery: order.delivery,
      total: order.total,
      itemCount: order.itemCount,
      lines: order.lines,
    },
  });
}
