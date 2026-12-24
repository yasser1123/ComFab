/**
 * Unit tests — money arithmetic (gap-analysis M15)
 *
 * These pin the cases that float arithmetic gets wrong.
 */

import { describe, it, expect } from "vitest";
import {
  toMinor,
  fromMinor,
  minorToNumber,
  percentOfMinor,
} from "@/lib/money";

describe("toMinor", () => {
  it("parses decimal strings exactly", () => {
    expect(toMinor("19.99")).toBe(1999);
    expect(toMinor("1234.56")).toBe(123456);
    expect(toMinor("0.01")).toBe(1);
    expect(toMinor("100")).toBe(10000);
    expect(toMinor("0")).toBe(0);
  });

  it("avoids the float error that parseFloat(x) * 100 introduces", () => {
    // parseFloat("19.99") * 100 === 1998.9999999999998
    expect(toMinor("19.99")).toBe(1999);
    expect(Number.isInteger(toMinor("19.99"))).toBe(true);
  });

  it("handles a single decimal place and trailing precision", () => {
    expect(toMinor("5.5")).toBe(550);
    expect(toMinor("5.")).toBe(500);
    expect(toMinor(".5")).toBe(50);
  });

  it("handles negatives and numeric input", () => {
    expect(toMinor("-19.99")).toBe(-1999);
    expect(toMinor(19.99)).toBe(1999);
  });

  it("returns 0 for empty input rather than NaN", () => {
    expect(toMinor("")).toBe(0);
  });
});

describe("fromMinor", () => {
  it("formats back to a two-decimal string", () => {
    expect(fromMinor(1999)).toBe("19.99");
    expect(fromMinor(123456)).toBe("1234.56");
    expect(fromMinor(1)).toBe("0.01");
    expect(fromMinor(0)).toBe("0.00");
    expect(fromMinor(10000)).toBe("100.00");
  });

  it("round-trips through toMinor", () => {
    for (const value of ["0.01", "19.99", "1234.56", "999.90", "100.00"]) {
      expect(fromMinor(toMinor(value))).toBe(value);
    }
  });

  it("formats negatives", () => {
    expect(fromMinor(-1999)).toBe("-19.99");
  });
});

describe("arithmetic that floats get wrong", () => {
  it("sums 0.1 + 0.2 exactly", () => {
    expect(fromMinor(toMinor("0.10") + toMinor("0.20"))).toBe("0.30");
    // for contrast: 0.1 + 0.2 === 0.30000000000000004
    expect(0.1 + 0.2).not.toBe(0.3);
  });

  it("multiplies a unit price by a quantity exactly", () => {
    const line = toMinor("1234.56") * 3;
    expect(fromMinor(line)).toBe("3703.68");
    // for contrast: 1234.56 * 3 === 3703.6800000000003
  });

  it("keeps a large cart exact", () => {
    let total = 0;
    for (let i = 0; i < 1000; i++) total += toMinor("19.99");
    expect(fromMinor(total)).toBe("19990.00");
  });
});

describe("percentOfMinor", () => {
  it("computes a percentage and rounds to the nearest minor unit", () => {
    expect(percentOfMinor(10000, 15)).toBe(1500);
    expect(percentOfMinor(1999, 10)).toBe(200); // 199.9 -> 200
    expect(percentOfMinor(333, 33)).toBe(110); // 109.89 -> 110
  });

  it("returns 0 for a zero or negative percentage", () => {
    expect(percentOfMinor(10000, 0)).toBe(0);
    expect(percentOfMinor(10000, -5)).toBe(0);
  });

  it("never leaves a fractional minor unit", () => {
    for (const percent of [7, 12.5, 33, 99]) {
      expect(Number.isInteger(percentOfMinor(123457, percent))).toBe(true);
    }
  });
});

describe("minorToNumber", () => {
  it("converts to major units for display", () => {
    expect(minorToNumber(1999)).toBe(19.99);
    expect(minorToNumber(0)).toBe(0);
  });
});
