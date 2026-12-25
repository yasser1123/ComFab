import { describe, expect, it } from "vitest";
import { returnPath } from "@/lib/return-path";

describe("returnPath", () => {
  it.each([
    ["/checkout", "/checkout"],
    ["/products?search=x#top", "/products?search=x#top"],
    ["/account/../checkout", "/checkout"],
  ])("goes back to %s", (given, expected) => {
    expect(returnPath(given)).toBe(expected);
  });

  it.each([
    null,
    "",
    "https://evil.example/checkout",
    "https:evil.example",
    "//evil.example",
    "/\\evil.example",
    "\\\\evil.example",
    "/\t/evil.example",
    "/.//evil.example",
    "javascript:alert(1)",
    "http://[",
  ])("never leaves the site for %j", (given) => {
    expect(returnPath(given)).toBe("/account");
  });
});
