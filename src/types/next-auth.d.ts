import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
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
