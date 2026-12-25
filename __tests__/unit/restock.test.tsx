// @vitest-environment jsdom
/** Restocking: the admin's form, and what its route accepts. */

import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/admin/product-sizes/[id]/stock/route";
import { SizeStock } from "@/components/admin/SizeStock";
import { NotEnoughStockError } from "@/lib/services/product.service";
import { button, click, pageText, show, type } from "./render";

const { auth, changeStock } = vi.hoisted(() => ({
  auth: vi.fn(),
  changeStock: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ auth }));
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/lib/services/product.service", async (original) => ({
  ...(await original<typeof import("@/lib/services/product.service")>()),
  productService: { changeStock },
}));

const SIZE_ID = "00000000-0000-4000-8000-000000000001";

const signedInAs = (role: string) => auth.mockResolvedValue({ user: { id: "1", role } });

const send = (body: string, id = SIZE_ID) =>
  POST(
    new NextRequest(`http://localhost/api/admin/product-sizes/${id}/stock`, {
      method: "POST",
      body,
    }),
    { params: Promise.resolve({ id }) }
  );

beforeEach(() => {
  auth.mockReset();
  changeStock.mockReset();
});

describe("the route", () => {
  it("is closed to everyone but the admin", async () => {
    auth.mockResolvedValue(null);
    expect((await send('{"change":5}')).status).toBe(401);
    signedInAs("customer");
    expect((await send('{"change":5}')).status).toBe(403);
    expect(changeStock).not.toHaveBeenCalled();
  });

  it.each(["", "{}", '{"change":0}', '{"change":1.5}', '{"change":"5"}', '{"change":1e9}', '{"stockQuantity":5}'])(
    "refuses %j",
    async (body) => {
      signedInAs("admin");
      expect((await send(body)).status).toBe(400);
      expect(changeStock).not.toHaveBeenCalled();
    }
  );

  it("passes the change on and answers with what there is now", async () => {
    signedInAs("admin");
    changeStock.mockResolvedValue({ id: SIZE_ID, stockQuantity: 12 });

    const response = await send('{"change":-2}');

    expect(changeStock).toHaveBeenCalledWith(SIZE_ID, -2);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ stockQuantity: 12 });
  });

  it("says how many are left when there are too few to take away", async () => {
    signedInAs("admin");
    changeStock.mockRejectedValue(new NotEnoughStockError(3));

    const response = await send('{"change":-5}');

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: "Cannot take away that many: only 3 left",
      available: 3,
    });
  });

  it("answers 404 for a size that does not exist", async () => {
    signedInAs("admin");
    changeStock.mockResolvedValue(null);
    expect((await send('{"change":5}')).status).toBe(404);

    // One that is not even an id never gets as far as the database.
    changeStock.mockClear();
    expect((await send('{"change":5}', "not-an-id")).status).toBe(404);
    expect(changeStock).not.toHaveBeenCalled();
  });
});

describe("the form", () => {
  const answer = (status: number, body: unknown) =>
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(body, { status })));

  beforeEach(() =>
    show(
      <SizeStock
        sizes={[{ id: SIZE_ID, sizeLabel: "L", sku: "SLV-L", stockQuantity: 2 }]}
      />
    )
  );

  it("needs a whole number above zero", async () => {
    for (const amount of ["", "0", "-3", "1.5"]) {
      await type("input", amount);
      expect(button("Add").disabled, amount).toBe(true);
      expect(button("Take away").disabled, amount).toBe(true);
    }
  });

  it.each([
    ["Add", 5],
    ["Take away", -5],
  ])("%s sends the change, and shows the total the server answers with", async (name, change) => {
    // Not 2 + 5: orders were placed since the page was opened.
    answer(200, { stockQuantity: 41 });
    await type("input", "5");
    await click(name);

    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe(`/api/admin/product-sizes/${SIZE_ID}/stock`);
    expect(JSON.parse(init!.body as string)).toEqual({ change });
    expect(pageText()).toContain("41 in stock");
    // Emptied, so that pressing again does not add the same delivery twice.
    expect(document.querySelector("input")!.value).toBe("");
  });

  it("shows why it was refused, and how many there are", async () => {
    answer(409, { error: "Cannot take away that many: only 1 left", available: 1 });
    await type("input", "2");
    await click("Take away");

    expect(document.querySelector("[role=alert]")!.textContent).toContain("only 1 left");
    expect(pageText()).toContain("1 in stock");
  });

  it("does not say it failed when no answer came", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await type("input", "2");
    await click("Add");

    expect(document.querySelector("[role=alert]")!.textContent).toContain(
      "may have been saved"
    );
  });
});
