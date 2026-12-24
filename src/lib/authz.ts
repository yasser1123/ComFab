import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

/**
 * Authorization helpers for API route handlers.
 *
 * `src/proxy.ts` deliberately excludes `/api` from its matcher, so every route
 * handler is responsible for its own authorization. Before these helpers the
 * check was copy-pasted into ~30 handler bodies, which meant the routes where
 * it was never pasted (success stories, Cloudinary signing) were silently
 * public, and the routes taking an id from the URL had no ownership check.
 *
 * Usage:
 *
 *   const gate = await requireAdmin();
 *   if (!gate.ok) return gate.response;
 *   // gate.user is typed and guaranteed to be an admin
 */

export type SessionUser = {
  id: string;
  role: "customer" | "doctor" | "admin";
  email?: string | null;
  name?: string | null;
};

export type AuthResult =
  | { ok: true; user: SessionUser }
  | { ok: false; response: NextResponse };

const unauthorized = () =>
  NextResponse.json({ error: "Unauthorized" }, { status: 401 });

const forbidden = () =>
  NextResponse.json({ error: "Forbidden" }, { status: 403 });

/**
 * Require any signed-in user. The `session()` callback in src/lib/auth.ts nulls
 * `session.user` for blocked accounts, so this rejects them too.
 */
export async function requireUser(): Promise<AuthResult> {
  const session = await auth();

  // A deactivated account keeps a valid JWT until the next refresh, so the
  // session callback flags it. Treat that as unauthenticated.
  if (!session?.user?.id || session.error === "BlockedAccount") {
    return { ok: false, response: unauthorized() };
  }

  return {
    ok: true,
    user: {
      id: session.user.id,
      role: session.user.role,
      email: session.user.email,
      name: session.user.name,
    },
  };
}

/**
 * Require a signed-in admin. Returns 401 when there is no session at all and
 * 403 when a real user lacks the role, so callers can tell "log in" apart from
 * "you may not do this".
 */
export async function requireAdmin(): Promise<AuthResult> {
  const gate = await requireUser();
  if (!gate.ok) return gate;

  if (gate.user.role !== "admin") {
    return { ok: false, response: forbidden() };
  }

  return gate;
}

/**
 * For an admin page that loads its data itself, on the server. Call it first.
 *
 * `src/proxy.ts` already turns others away, but it goes by the role in the cookie.
 * That is from when the browser last asked for its session, so somebody who keeps
 * an old cookie keeps the old role there. This asks the way the API routes do.
 */
export async function requireAdminPage(): Promise<void> {
  const gate = await requireAdmin();
  if (!gate.ok) redirect("/");
}

/**
 * Assert that a resource belongs to the current user.
 *
 * Returns 404 rather than 403 on mismatch: telling an attacker that a resource
 * exists but belongs to someone else is itself a disclosure, so a missing
 * resource and someone else's resource are made indistinguishable.
 */
export function requireOwnership(
  user: SessionUser,
  ownerId: string | null | undefined,
  notFoundMessage = "Not found"
): { ok: true } | { ok: false; response: NextResponse } {
  if (!ownerId || ownerId !== user.id) {
    return {
      ok: false,
      response: NextResponse.json({ error: notFoundMessage }, { status: 404 }),
    };
  }
  return { ok: true };
}

/**
 * Require a doctor whose application has actually been approved.
 *
 * Use this for anything that grants a doctor *privilege* — wholesale pricing,
 * quota, B2B-only catalogue. Never gate a privilege on `role === "doctor"`:
 * the role is self-assigned at application time so an applicant can present it
 * before any human has reviewed their licence. Approval lives in
 * `doctor_profiles.verification_status`, and only an admin can set it.
 */
export async function requireApprovedDoctor(): Promise<AuthResult> {
  const gate = await requireUser();
  if (!gate.ok) return gate;

  const { db } = await import("@/lib/db");
  const { doctorProfiles } = await import("@/lib/db/schema");
  const { eq } = await import("drizzle-orm");

  const [profile] = await db
    .select({ status: doctorProfiles.verificationStatus })
    .from(doctorProfiles)
    .where(eq(doctorProfiles.userId, gate.user.id))
    .limit(1);

  if (profile?.status !== "approved") {
    return { ok: false, response: forbidden() };
  }

  return gate;
}
