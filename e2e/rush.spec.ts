/**
 * Twenty signed-in shoppers send their order for the last item at the same
 * moment, through the running shop: sessions, routes, connection pool and all.
 */

import type { APIRequestContext } from "@playwright/test";
import { RUSH_SHOPPERS, TEST_PASSWORD } from "../scripts/seed/test-accounts";
import { getSize, query, setStock } from "./database";
import { expect, signIn, someAddress, test } from "./fixtures";

const ITEM = { slug: "compression-tights", label: "XL" };

test("twenty orders at once for the last item: one goes through", async ({
  playwright,
  baseURL,
}) => {
  test.setTimeout(120_000);
  await setStock(ITEM.slug, ITEM.label, 1);
  const { id: sizeId } = await getSize(ITEM.slug, ITEM.label);

  const shoppers: APIRequestContext[] = [];
  for (const { email } of RUSH_SHOPPERS) {
    const shopper = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: { "x-forwarded-for": someAddress() },
    });
    await signIn(shopper, { email, password: TEST_PASSWORD });
    await shopper.delete("/api/cart");
    const added = await shopper.post("/api/cart", {
      data: { sizeId, quantity: 1 },
    });
    expect(added.status()).toBe(201);
    shoppers.push(shopper);
  }

  const responses = await Promise.all(
    shoppers.map((shopper, i) =>
      shopper.post("/api/orders", {
        data: {
          customerInfo: { name: `متسوق ${i + 1}`, phone: "01000000000" },
          shippingAddress: { line1: "1 Example Street", city: "Cairo" },
        },
      })
    )
  );

  const statuses = responses.map((response) => response.status());
  expect(statuses.filter((status) => status === 201)).toHaveLength(1);
  expect(statuses.filter((status) => status === 409)).toHaveLength(19);
  expect((await getSize(ITEM.slug, ITEM.label)).stock).toBe(0);

  const winner = (await responses[statuses.indexOf(201)].json()).order;
  expect(
    await query(
      `select o.order_number, i.quantity from order_items i
       join orders o on o.id = i.order_id
       join users u on u.id = o.user_id
       where i.size_id = $1 and o.created_at > now() - interval '2 minutes'
         and u.email like 'rush-%'`,
      [sizeId]
    )
  ).toEqual([{ order_number: winner.orderNumber, quantity: 1 }]);

  await Promise.all(shoppers.map((shopper) => shopper.dispose()));
});
