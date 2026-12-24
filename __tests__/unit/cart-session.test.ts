/** The guest's cart cookie: only what this server signed opens a cart. */

import { createHmac } from "node:crypto";
import { expect, it, vi } from "vitest";
import { createCartSession, verifyCartSessionToken } from "@/lib/cart-session";

vi.mock("@/lib/env", () => ({ env: { AUTH_SECRET: "unit-tests-only" } }));

const { id, token } = createCartSession();
const signature = token.slice(id.length + 1);
const other = createCartSession();

it("accepts what it issued, and reads the id back", () => {
  expect(verifyCartSessionToken(token)).toEqual({ id, needsRefresh: false });
});

it("never issues the same id twice", () => {
  expect(other.id).not.toBe(id);
});

it.each([
  ["no cookie", undefined],
  ["an empty cookie", ""],
  ["an id without a signature", id],
  ["an id with an empty signature", `${id}.`],
  ["a signature without an id", `.${signature}`],
  ["somebody else's id under this signature", `${other.id}.${signature}`],
  ["this id under somebody else's signature", other.token.replace(other.id, id)],
  ["a signature with one letter changed", `${id}.${signature.startsWith("A") ? "B" : "A"}${signature.slice(1)}`],
  ["a signature cut short", token.slice(0, -1)],
  ["a signature with more behind it", `${token}A`],
  [
    "a signature made with another secret",
    `${id}.${createHmac("sha256", "another-secret").update(id).digest("base64url")}`,
  ],
  ["something that only looks like the old format", "sess_abc_1"],
])("refuses %s", (_, cookie) => {
  expect(verifyCartSessionToken(cookie)).toBeNull();
});

it("knows a cookie from before they were signed", () => {
  expect(verifyCartSessionToken("sess_1700000000000_abcd1234")).toEqual({
    id: "sess_1700000000000_abcd1234",
    needsRefresh: true,
  });
});
