import { describe, expect, it } from "vitest";

import { FRAGRANCES } from "../src/data/fragrances.ts";
import { DELIVERY_FEES, deliveryFeeFor, priceFor } from "../src/data/prices.ts";
import { priceLines, sanitizeLines, subtotalOf, totalsOf } from "../src/lib/cart-lines.ts";
import { loadCatalog, loadCollection, loadFragrance } from "../src/lib/catalog.ts";
import { formatRupees } from "../src/lib/money.ts";
import { buildOrder, normalizePhone, orderNumber, orderText, validateOrder, whatsappUrl } from "../src/lib/orders.ts";

const VALID = {
  name: "Ayesha Khan",
  phone: "0300 1234567",
  email: "",
  address: "House 12, Street 4, Gulberg III",
  city: "Lahore",
  notes: "",
};

describe("prices", () => {
  it("prices every fragrance within Rs 4,000 – 5,000", () => {
    for (const fragrance of FRAGRANCES) {
      const price = priceFor(fragrance.handle);
      expect(price).toBeGreaterThanOrEqual(4000);
      expect(price).toBeLessThanOrEqual(5000);
    }
  });

  it("prices the richest note lists highest", () => {
    expect(priceFor("naqsh")).toBe(5000);
    expect(priceFor("laila-majnu")).toBe(5000);
    expect(priceFor("almas")).toBe(4000);
  });

  it("puts a 50 ml variant at that price on every catalogue entry", () => {
    const catalog = loadCatalog();
    expect(catalog).toHaveLength(9);
    for (const entry of catalog) {
      expect(entry.commerce?.minPrice).toEqual({
        amount: String(priceFor(entry.fragrance.handle)),
        currencyCode: "PKR",
      });
      expect(entry.commerce?.variants[0]?.title).toBe("50 ml");
    }
  });

  it("formats rupees with grouping", () => {
    expect(formatRupees(4000)).toBe("Rs 4,000");
    expect(formatRupees(12000)).toBe("Rs 12,000");
  });

  it("resolves collections and products by handle only", () => {
    expect(loadCollection("all")?.entries).toHaveLength(9);
    expect(loadCollection("nope")).toBeNull();
    expect(loadFragrance("nope")).toBeNull();
  });
});

describe("cart lines", () => {
  const [a, b] = FRAGRANCES;

  it("drops unknown handles and bad quantities, and merges repeats", () => {
    const lines = sanitizeLines([
      { handle: a!.handle, quantity: 1 },
      { handle: a!.handle, quantity: 2 },
      { handle: "not-a-perfume", quantity: 1 },
      { handle: b!.handle, quantity: Number.NaN },
      { handle: b!.handle, quantity: 0 },
      "junk",
    ]);
    expect(lines).toEqual([{ handle: a!.handle, quantity: 3 }]);
  });

  it("caps a line at 10 bottles", () => {
    expect(sanitizeLines([{ handle: a!.handle, quantity: 99 }])[0]?.quantity).toBe(10);
  });

  it("prices from the price list, never from the input", () => {
    const priced = priceLines(sanitizeLines([
      { handle: a!.handle, quantity: 2, price: 1 },
      { handle: b!.handle, quantity: 1 },
    ]));
    expect(subtotalOf(priced)).toBe(2 * priceFor(a!.handle) + priceFor(b!.handle));
  });

  it("charges Rs 200 for Lahore, however it is written, and Rs 300 elsewhere", () => {
    expect(DELIVERY_FEES).toEqual({ lahore: 200, otherCities: 300 });
    for (const city of ["Lahore", " lahore ", "LAHORE", "Lahore Cantt", "Lahor", "LHR", "لاہور"])
      expect(deliveryFeeFor(city), city).toBe(200);
    for (const city of ["Karachi", "Islamabad", "Multan", "New Lahore Road, Sheikhupura", ""])
      expect(deliveryFeeFor(city), city).toBe(300);
  });

  it("adds delivery once per order, and none to an empty bag", () => {
    const priced = priceLines([{ handle: "almas", quantity: 3 }]);
    expect(totalsOf(priced, "Lahore")).toEqual({ subtotal: 12000, delivery: 200, total: 12200 });
    expect(totalsOf(priced, "Karachi")).toEqual({ subtotal: 12000, delivery: 300, total: 12300 });
    expect(totalsOf([], "Lahore")).toEqual({ subtotal: 0, delivery: 0, total: 0 });
  });
});

describe("orders", () => {
  const lines = [{ handle: "naqsh", quantity: 2 }];

  it("accepts Pakistani mobile numbers in common forms", () => {
    expect(normalizePhone("0300 1234567")).toBe("+923001234567");
    expect(normalizePhone("+92 300-1234567")).toBe("+923001234567");
    expect(normalizePhone("923001234567")).toBe("+923001234567");
    expect(normalizePhone("042 1234567")).toBeNull();
    expect(normalizePhone("12345")).toBeNull();
  });

  it("validates a complete order and recomputes its total", () => {
    const result = validateOrder({ ...VALID, lines });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const order = buildOrder(result.customer, result.lines, "BS-TEST");
    expect(order.subtotal).toBe(10000);
    expect(order.delivery).toBe(200);
    expect(order.total).toBe(10200);
    expect(order.itemCount).toBe(2);
    expect(order.customer.phone).toBe("+923001234567");
  });

  it("writes the whole order into a WhatsApp message to the house", () => {
    const result = validateOrder({ ...VALID, notes: "Ring & wait #2", lines });
    if (!result.ok) throw new Error("expected a valid order");
    const message = orderText(buildOrder(result.customer, result.lines, "BS-TEST"));
    expect(message).toContain("*New order BS-TEST*");
    expect(message).toContain("2 × Naqsh (50 ml) = Rs 10,000");
    expect(message).toContain("Delivery (Lahore): Rs 200");
    expect(message).toContain("*Total: Rs 10,200*");
    expect(message).toContain("Address: House 12, Street 4, Gulberg III");
    expect(message).not.toMatch(/cash|email/i);

    const url = new URL(whatsappUrl(message));
    expect(url.origin + url.pathname).toBe("https://wa.me/923077744468");
    expect(url.searchParams.get("text")).toBe(message);
  });

  it("reports each missing field", () => {
    const result = validateOrder({ name: "", phone: "1", address: "x", city: "", email: "bad", lines: [] });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(["address", "city", "email", "lines", "name", "phone"]);
  });

  it("refuses very large orders", () => {
    const big = FRAGRANCES.map((fragrance) => ({ handle: fragrance.handle, quantity: 10 }));
    const result = validateOrder({ ...VALID, lines: big });
    expect(result.ok).toBe(false);
  });

  it("makes readable order numbers", () => {
    expect(orderNumber(new Date("2026-12-25T10:00:00Z"), () => 0)).toBe("BS-261225-2222");
  });
});
