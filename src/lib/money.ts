/**
 * Money arithmetic in integer minor units (piastres).
 *
 * Prices are `decimal(10,2)` in Postgres, which is exact. Drizzle returns
 * them as strings, also exact. Every calculation then did `parseFloat` and
 * worked in IEEE-754 doubles, which is not:
 *
 *   0.1 + 0.2                     === 0.30000000000000004
 *   1234.56 * 3                   === 3703.6800000000003
 *   subtotal * (15 / 100)         rounds differently depending on subtotal
 *
 * On a single item nobody notices. Across a large cart, a percentage
 * discount, and a total written back to a decimal column, the cents drift —
 * and `total` is what the customer is charged.
 *
 * Storage stays `decimal`. Only the arithmetic moves to integers: parse to
 * piastres, compute exactly, format back once at the end.
 */

/** Smallest currency unit per major unit. EGP has 100 piastres. */
const MINOR_PER_MAJOR = 100;

/**
 * Parse a decimal money string (or number) into integer minor units.
 *
 * Parses the string directly rather than via `parseFloat(x) * 100`, because
 * that multiplication reintroduces exactly the error this exists to avoid:
 * `parseFloat("19.99") * 100` is 1998.9999999999998.
 */
export function toMinor(value: string | number): number {
  const text = typeof value === "number" ? value.toFixed(2) : value.trim();

  if (text === "") return 0;

  const match = /^(-?)(\d*)(?:\.(\d*))?$/.exec(text);

  if (!match) {
    // Not a shape we recognise; fall back rather than throw inside a checkout.
    const parsed = Number(text);
    return Number.isFinite(parsed) ? Math.round(parsed * MINOR_PER_MAJOR) : 0;
  }

  const [, sign, whole, fraction = ""] = match;
  const padded = (fraction + "00").slice(0, 2);
  const minor = Number(whole || "0") * MINOR_PER_MAJOR + Number(padded);

  return sign === "-" ? -minor : minor;
}

/** Format integer minor units back to a decimal string for storage. */
export function fromMinor(minor: number): string {
  const negative = minor < 0;
  const abs = Math.abs(Math.round(minor));
  const whole = Math.floor(abs / MINOR_PER_MAJOR);
  const fraction = String(abs % MINOR_PER_MAJOR).padStart(2, "0");

  return `${negative ? "-" : ""}${whole}.${fraction}`;
}

/** Minor units as a plain number of major units, for display and JSON. */
export function minorToNumber(minor: number): number {
  return Math.round(minor) / MINOR_PER_MAJOR;
}

/**
 * A percentage of an amount, rounded half-up to the nearest minor unit.
 *
 * Rounding is applied once, here, rather than emerging from float arithmetic
 * at whatever precision it happens to land on.
 */
export function percentOfMinor(minor: number, percent: number): number {
  if (percent <= 0) return 0;
  return Math.round((minor * percent) / 100);
}
