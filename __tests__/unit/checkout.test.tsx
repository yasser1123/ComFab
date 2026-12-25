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

describe("saved addresses", () => {
  /** What was sent to be ordered. */
  let ordered: { shippingAddress?: { line1: string }; shippingAddressId?: string };

  beforeEach(() => {
    signedIn();
    answers["/api/orders"] = async (init) => {
      ordered = JSON.parse(init!.body as string);
      return Response.json({ order: { orderNumber: "CF-1" } });
    };
  });

  async function openAddressStep() {
    await show(<CheckoutPage />);
    await type("#checkout-phone", "01000000000");
    await click("استمرار");
  }

  async function typeAddress() {
    await type("#checkout-line1", "٣ شارع جديد");
    await type("#checkout-city", "طنطا");
  }

  /** From the address to the end. */
  async function finish() {
    await click("استمرار");
    await click("استمرار");
    await click("تأكيد الطلب");
  }

  function arriveLate() {
    let answer!: (response: Response) => void;
    answers["/api/account/addresses"] = () => new Promise((resolve) => (answer = resolve));
    return () => act(async () => answer(Response.json({ addresses: ADDRESSES })));
  }

  it("that arrive late do not replace a new one being typed", async () => {
    const arrive = arriveLate();
    await openAddressStep();
    await type("#checkout-line1", "٣ شارع جديد");
    await arrive();

    expect(value("line1")).toBe("٣ شارع جديد");
    // They are there to be picked, though.
    expect(pageText()).toContain("١ شارع البيت");

    await type("#checkout-city", "طنطا");
    await finish();
    expect(ordered.shippingAddress).toMatchObject({ line1: "٣ شارع جديد", city: "طنطا" });
    expect(ordered.shippingAddressId).toBeUndefined();
  });

  it("that arrive at the review do not change where the order goes", async () => {
    const arrive = arriveLate();
    await openAddressStep();
    await typeAddress();
    await click("استمرار");
    await click("استمرار");
    await arrive();
    expect(pageText()).toContain("٣ شارع جديد");

    await click("تأكيد الطلب");
    expect(ordered.shippingAddress).toMatchObject({ line1: "٣ شارع جديد" });
    expect(ordered.shippingAddressId).toBeUndefined();
  });

  it("that arrive late still offer the default to who has typed nothing", async () => {
    const arrive = arriveLate();
    await openAddressStep();
    await arrive();
    await finish();

    expect(ordered.shippingAddressId).toBe("a");
    expect(ordered.shippingAddress).toBeUndefined();
  });

  it.each([
    ["there is no connection", () => Promise.reject(new TypeError("Failed to fetch"))],
    ["the server fails", async () => Response.json({ error: "x" }, { status: 500 })],
    ["something else answers", async () => new Response("<html>", { status: 502 })],
    ["there are none", async () => Response.json({ addresses: [] })],
  ])("leave the form for a new one open when %s", async (_, answer) => {
    answers["/api/account/addresses"] = answer;
    await openAddressStep();
    await typeAddress();
    await finish();

    expect(ordered.shippingAddress).toMatchObject({ line1: "٣ شارع جديد", city: "طنطا" });
  });
});

it("says in Arabic that the login has expired, and where to sign in again", async () => {
  signedIn();
  answers["/api/orders"] = async () =>
    Response.json({ error: "Unauthorized" }, { status: 401 });
  await show(<CheckoutPage />);
  await type("#checkout-phone", "01000000000");
  for (let step = 0; step < 3; step++) await click("استمرار");
  await click("تأكيد الطلب");

  const alert = document.querySelector("[role=alert]")!;
  expect(alert.textContent).toContain("انتهت مدة تسجيل الدخول");
  expect(alert.textContent).not.toMatch(/[a-z]/i);
  expect(alert.querySelector("a")!.getAttribute("href")).toBe(
    "/auth/login?callbackUrl=/checkout"
  );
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
