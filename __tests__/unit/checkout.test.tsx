// @vitest-environment jsdom
/** What the checkout page does while things load late, or do not load. */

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
