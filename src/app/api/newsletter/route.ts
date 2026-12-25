import { NextResponse } from "next/server";

/**
 * Newsletter sign-up. Only reports success when the address reached a list:
 * set `NEWSLETTER_ENDPOINT` to a URL that accepts `POST {"email": "..."}`.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const email = String(form?.get("email") ?? "").trim();

  if (!EMAIL.test(email)) {
    return NextResponse.json({ status: "invalid", message: "That address does not look right. Try again?" });
  }

  const endpoint = process.env.NEWSLETTER_ENDPOINT;
  if (!endpoint) {
    return NextResponse.json({
      status: "unconfigured",
      message:
        "The mailing list is not connected yet, so you have not been subscribed. Follow us on Instagram in the meantime.",
    });
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    return NextResponse.json({ status: "subscribed", message: "You're on the list. Welcome." });
  } catch (error) {
    console.error("Newsletter endpoint failed", error);
    return NextResponse.json({ status: "failed", message: "That did not go through. Please try again shortly." });
  }
}
