import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    /**
     * Set when the account has been deactivated since the JWT was issued.
     * Consumers must treat a session carrying this as unauthenticated;
     * `requireUser()` in src/lib/authz.ts is the enforcement point.
     */
    error?: "BlockedAccount";
    user: {
      id: string;
      role: "customer" | "doctor" | "admin";
      doctorStatus?: "pending" | "under_review" | "approved" | "rejected";
    } & DefaultSession["user"];
  }

  interface User {
    role?: "customer" | "doctor" | "admin";
  }
}
