// @vitest-environment jsdom
/** What the checkout page does while things load late, or do not load. */

import { act } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CheckoutPage from "@/app/(storefront)/checkout/page";
import { useCartStore } from "@/lib/stores/cart.store";
import { click, pageText, show, type } from "./render";

const { push, useSession } = vi.hoisted(() => ({
  push: vi.fn(),
  useSession: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("next-auth/react", () => ({ useSession }));
vi.mock("@/hooks/use-analytics", () => ({
  useAnalytics: () => ({ trackEvent: vi.fn() }),
}));

/** A cart line, as the server sends it. */
const LINE = {
  id: "line-1",
  sizeId: "size-1",
  quantity: 1,
  size: {
    id: "size-1",
    sizeLabel: "M",
    priceModifier: "0",
    stockQuantity: 9,
    product: {
      id: "product-1",
      name: "Arm sleeve",
      nameAr: "كم ضاغط",
      slug: "arm-sleeve",
      basePrice: "300.00",
      images: [],
    },
  },
};

const ADDRESSES = [
  { id: "a", label: "home", line1: "١ شارع البيت", city: "القاهرة", isDefault: true },
  { id: "b", label: "work", line1: "٢ شارع العمل", city: "الجيزة", isDefault: false },
];

/** What each address answers. A test replaces the ones it is about. */
let answers: Record<string, (init?: RequestInit) => Promise<Response>>;

beforeEach(() => {
  push.mockReset();
  signedOut();
  useCartStore.setState({ items: [] });
  answers = {
    "/api/cart": async () => Response.json({ items: [LINE] }),
    "/api/account/addresses": async () => Response.json({ addresses: ADDRESSES }),
    "/api/doctor/discount": async () => Response.json({ discountPercent: 0 }),
  };
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) =>
    answers[url.split("?")[0]](init)
  );
});

const signedOut = () => useSession.mockReturnValue({ data: null });
/** A new object every time, like the one next-auth makes when it asks again. */
const signedIn = () =>
  useSession.mockReturnValue({
    data: { user: { id: "1", name: "اسم الحساب", email: "account@example.com" } },
  });

const value = (id: string) =>
  document.querySelector<HTMLInputElement>(`#checkout-${id}`)!.value;

describe("the account's name and email", () => {
  it("fill the fields the shopper has left empty", async () => {
    await show(<CheckoutPage />);
    signedIn();
    await show(<CheckoutPage />);

    expect(value("name")).toBe("اسم الحساب");
    expect(value("email")).toBe("account@example.com");
  });

  it("do not replace what was typed before the session loaded", async () => {
    await show(<CheckoutPage />);
    await type("#checkout-name", "منى تجريبي");
    await type("#checkout-email", "typed@example.com");
    signedIn();
    await show(<CheckoutPage />);

    expect(value("name")).toBe("منى تجريبي");
    expect(value("email")).toBe("typed@example.com");
  });

  // The page asks for the session again every five minutes.
  it("do not come back when the session is refreshed", async () => {
    signedIn();
    await show(<CheckoutPage />);
    await type("#checkout-name", "منى تجريبي");
    await type("#checkout-email", "");
    signedIn();
    await show(<CheckoutPage />);

    expect(value("name")).toBe("منى تجريبي");
    expect(value("email")).toBe("");
  });
});

it("a refreshed session does not change the address that was picked", async () => {
  signedIn();
  await show(<CheckoutPage />);
  await type("#checkout-phone", "01000000000");
  await click("استمرار");
  const other = [...document.querySelectorAll("button")].find((b) =>
    b.textContent?.includes("٢ شارع العمل")
  )!;
  await click(other.textContent!.trim());
  signedIn();
  await show(<CheckoutPage />);
  await click("استمرار");
  await click("استمرار");

  expect(pageText()).toContain("مراجعة الطلب");
  expect(pageText()).toContain("٢ شارع العمل");
  expect(pageText()).not.toContain("١ شارع البيت");
});

describe("when the connection drops while ordering", () => {
  const alert = () => document.querySelector("[role=alert]")?.textContent;

  async function fillAndConfirm() {
    signedIn();
    await show(<CheckoutPage />);
    await type("#checkout-phone", "01000000000");
    for (let step = 0; step < 3; step++) await click("استمرار");
    await click("تأكيد الطلب");
  }

  it.each([
    ["no answer at all", () => Promise.reject(new TypeError("Failed to fetch"))],
    ["an answer cut short", async () => new Response('{"order":{"orderNu')],
    ["a gateway's own page", async () => new Response("<html>", { status: 502 })],
  ])("%s: says in Arabic that trying again is safe", async (_, order) => {
    answers["/api/orders"] = order;
    await fillAndConfirm();

    expect(alert()).toContain("حاول مرة أخرى");
    expect(alert()).toContain("لن يُسجّل طلبك مرتين");
    expect(alert()).not.toMatch(/[a-z]/i);
  });

  it("and it is safe: the second try carries the same key", async () => {
    const keys: string[] = [];
    answers["/api/orders"] = async (init) => {
      keys.push(new Headers(init!.headers).get("Idempotency-Key")!);
      if (keys.length === 1) throw new TypeError("Failed to fetch");
      return Response.json({ order: { orderNumber: "CF-1" } });
    };
    await fillAndConfirm();
    await click("تأكيد الطلب");

    expect(keys[0]).toBeTruthy();
    expect(keys[1]).toBe(keys[0]);
    expect(push).toHaveBeenCalledWith("/order-confirmation?order=CF-1");
  });

  it("still shows the server's own reason when it gives one", async () => {
    answers["/api/orders"] = async () =>
      Response.json({ error: "سلة التسوق فارغة" }, { status: 400 });
    await fillAndConfirm();

    expect(alert()).toBe("سلة التسوق فارغة");
  });
});

describe("an empty cart", () => {
  const EMPTY = "السلة فارغة";

  it("is not announced before the server has answered", async () => {
    let answer!: (response: Response) => void;
    answers["/api/cart"] = () => new Promise((resolve) => (answer = resolve));

    await show(<CheckoutPage />);
    expect(pageText()).not.toContain(EMPTY);

    await act(async () => answer(Response.json({ items: [] })));
    expect(pageText()).toContain(EMPTY);
  });

  it("is not in the page the server sends", () => {
    expect(renderToString(<CheckoutPage />)).not.toContain(EMPTY);
  });

  it.each([
    ["the server fails", async () => Response.json({ error: "x" }, { status: 500 })],
    ["there is no connection", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("is not announced when %s, and the shopper can try again", async (_, cart) => {
    const works = answers["/api/cart"];
    answers["/api/cart"] = cart;
    await show(<CheckoutPage />);
    expect(pageText()).not.toContain(EMPTY);
    expect(pageText()).toContain("تعذر تحميل السلة");

    answers["/api/cart"] = works;
    await click("إعادة المحاولة");
    expect(pageText()).toContain("كم ضاغط");
  });
});
