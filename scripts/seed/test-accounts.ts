/**
 * Accounts for the end-to-end tests and for trying the shop on your own machine.
 *
 * Their password is public, so scripts/seed/index.ts only ever creates them in a
 * local database.
 */

export const TEST_PASSWORD = "local-only-password";

export const TEST_ACCOUNTS = {
  admin: { email: "admin@example.com", firstName: "مدير", lastName: "تجريبي" },
  shopper: { email: "shopper@example.com", firstName: "عميل", lastName: "تجريبي" },
  doctor: { email: "doctor@example.com", firstName: "طبيب", lastName: "تجريبي" },
} as const;

/** Twenty more shoppers, who all want the last item at the same moment. */
export const RUSH_SHOPPERS = Array.from({ length: 20 }, (_, i) => ({
  email: `rush-${i + 1}@example.com`,
  firstName: "متسوق",
  lastName: String(i + 1),
}));
