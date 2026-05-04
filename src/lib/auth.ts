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
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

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
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.picture = user.image ?? token.picture;
      }

      // For doctors, fetch current verification status on each token refresh
      if (token.role === "doctor" && token.id) {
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
