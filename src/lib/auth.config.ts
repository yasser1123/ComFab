import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe half of the NextAuth configuration.
 *
 * `src/proxy.ts` runs on every page navigation. Importing the full config
 * there dragged in the Drizzle adapter, the Neon client and bcryptjs, and —
 * worse — ran the full `jwt` callback, which issues a database query to
 * re-check `is_active`. That is a round trip to Neon on page navigations,
 * before any page code runs.
 *
 * This module contains only what routing decisions need: the session strategy,
 * the sign-in pages, and a `session` callback that maps an already-decoded
 * token onto the session object. No providers, no adapter, no database, no
 * bcrypt.
 *
 * `src/lib/auth.ts` spreads this and adds everything that needs Node.
 */
export const authConfig = {
  session: { strategy: "jwt" },

  // Providers are attached in src/lib/auth.ts. The array must exist here for
  // the config to typecheck, and middleware never runs a provider: it only
  // verifies and decodes the JWT that a provider previously issued.
  providers: [],

  callbacks: {
    /**
     * Pure token -> session mapping. Safe on the edge because every value it
     * reads was written into the JWT by the Node-side `jwt` callback.
     */
    async session({ session, token }) {
      if (token.error === "BlockedAccount") {
        session.error = "BlockedAccount";
        return session;
      }

      if (session.user) {
        session.user.role = token.role as "customer" | "doctor" | "admin";
        session.user.id = token.id as string;
        session.user.image = token.picture as string | undefined;

        if (token.doctorStatus) {
          session.user.doctorStatus = token.doctorStatus as
            | "pending"
            | "under_review"
            | "approved"
            | "rejected";
        }
      }

      return session;
    },
  },

  pages: {
    signIn: "/auth/login",
    newUser: "/auth/register",
  },
} satisfies NextAuthConfig;

export default authConfig;
