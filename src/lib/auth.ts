import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db";
import {
  users,
  accounts,
  sessions,
  verificationTokens,
  authenticators,
  doctorProfiles,
} from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { rateLimit } from "@/lib/rate-limit";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
    authenticatorsTable: authenticators,
  }),
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        if (!credentials?.email || !credentials?.password) return null;

        // Credential stuffing throttle. Keyed by client where the platform
        // gives us one, and additionally by the email being attacked so that
        // rotating source addresses does not buy unlimited guesses against a
        // single account.
        const email = String(credentials.email).trim().toLowerCase();
        const ip =
          request?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          "unknown";

        const byIp = rateLimit(`login:ip:${ip}`, 10, 60_000);
        const byAccount = rateLimit(`login:email:${email}`, 5, 60_000);

        if (!byIp.ok || !byAccount.ok) {
          throw new Error("TooManyAttempts");
        }

        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, credentials.email as string));

        if (!user) return null;

        if (!user.passwordHash) return null;

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );
        if (!isPasswordValid) return null;

        if (!user.isActive) {
          throw new Error("BlockedAccount");
        }

        return {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          role: user.role,
        };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
          role: "customer", // Default role
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (user?.id) {
        const [dbUser] = await db
          .select({ isActive: users.isActive })
          .from(users)
          .where(eq(users.id, user.id))
          .limit(1);
        if (dbUser && !dbUser.isActive) {
          return false; // Deny sign in
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.picture = user.image ?? token.picture;
      }

      // Re-check isActive every 5 minutes to invalidate sessions of blocked users
      // without adding a DB query to every single authenticated request.
      const nowSecs = Math.floor(Date.now() / 1000);
      const lastCheck = (token.activeCheckedAt as number) ?? 0;
      const CHECK_INTERVAL_SECS = 5 * 60; // 5 minutes
      if (token.id && nowSecs - lastCheck > CHECK_INTERVAL_SECS) {
        try {
          const [dbUser] = await db
            .select({ isActive: users.isActive })
            .from(users)
            .where(eq(users.id, token.id as string))
            .limit(1);
          if (dbUser && !dbUser.isActive) {
            token.error = "BlockedAccount";
          } else {
            delete token.error;
          }
          token.activeCheckedAt = nowSecs;
        } catch {
          // keep previous state on transient errors
        }
      }

      // For doctors, fetch current verification status on each token refresh
      if (token.role === "doctor" && token.id && token.error !== "BlockedAccount") {
        try {
          const [profile] = await db
            .select({ verificationStatus: doctorProfiles.verificationStatus })
            .from(doctorProfiles)
            .where(eq(doctorProfiles.userId, token.id as string))
            .limit(1);
          token.doctorStatus = profile?.verificationStatus ?? "pending";
        } catch {
          token.doctorStatus = "pending";
        }
      }

      return token;
    },
    async session({ session, token }) {
      // Surface the block as an error on the session rather than nulling
      // `session.user`, which is declared non-optional. Every consumer that
      // read a property off it would have thrown.
      if (token.error === "BlockedAccount") {
        session.error = "BlockedAccount";
        return session;
      }
      if (session.user) {
        session.user.role = token.role as "customer" | "doctor" | "admin";
        session.user.id = token.id as string;
        session.user.image = token.picture as string | undefined;
        if (token.doctorStatus) {
          session.user.doctorStatus = token.doctorStatus as "pending" | "under_review" | "approved" | "rejected";
        }
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      // When a new user is created via OAuth, populate firstName/lastName from name
      if (user.name && user.id) {
        const nameParts = user.name.split(" ");
        const firstName = nameParts[0] || "";
        const lastName = nameParts.slice(1).join(" ") || "";
        await db
          .update(users)
          .set({ firstName, lastName, image: user.image ?? null })
          .where(eq(users.id, user.id));
      }
    },
  },
  pages: {
    signIn: "/auth/login",
    newUser: "/auth/register",
  },
});
