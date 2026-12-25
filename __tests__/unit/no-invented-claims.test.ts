import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The first design came with invented partners, figures, quotes and contact details. This is a
// medical shop, so nothing of that kind may be shown until the client confirms it.
const invented = [
  "98.4%", "شركاء موثوقون", "مستشفى القاهرة", "مريض سابق", "معتمد", "متخصصين طبيين", "ضمان شامل",
  "صديقة للبيئة", "info@comfab.com", "123 456 7890", "123-456-7890", "100 000 0000", "+201000000000",
];

const files = ["src/app/(storefront)", "src/components"].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith(".tsx"))
    .map((name) => ({ name, text: readFileSync(join(dir, name), "utf8") })),
);

describe("what the shop says about itself", () => {
  it("reads the pages", () => expect(files.length).toBeGreaterThan(50));

  it.each(invented)("does not show %s", (phrase) => {
    expect(files.filter((file) => file.text.includes(phrase)).map((file) => file.name)).toEqual([]);
  });
});
