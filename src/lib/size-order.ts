/**
 * Sizes from small to large.
 *
 * The database cannot do this: by name, L comes before S. Without any order Postgres
 * answers as the rows lie on disk, and an order moves the row it takes stock from,
 * so the buttons changed places.
 */

/** Where a label stands: M is 0, L is 1, XL is 2, and XXL or 2XL is 3. S is -1. */
function rank(label: string): number {
  const parts = label.toUpperCase().split("/").map((part) => {
    const [, times, xs, letter] =
      /^(?:(\d+)X|(X*))([SML])$/.exec(part.trim()) ?? [];
    if (!letter) return Infinity;
    if (letter === "M") return 0;
    const extra = 1 + (times ? Number(times) : xs.length);
    return letter === "S" ? -extra : extra;
  });
  // "S/M" stands between the two.
  return parts.reduce((sum, part) => sum + part, 0) / parts.length;
}

/**
 * A sorted copy. Labels that are not letters come last, numbers by their value, and
 * the id settles what is still equal, so the order is the same every time.
 */
export function sortSizes<T extends { id: string; sizeLabel: string }>(sizes: T[]): T[] {
  return [...sizes].sort(
    (a, b) =>
      // Two labels without a rank give NaN here, which moves on to the next line.
      rank(a.sizeLabel) - rank(b.sizeLabel) ||
      a.sizeLabel.localeCompare(b.sizeLabel, "en", { numeric: true }) ||
      a.id.localeCompare(b.id)
  );
}
