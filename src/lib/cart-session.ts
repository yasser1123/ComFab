import crypto from "crypto";
import { env } from "@/lib/env";

/**
 * Signed guest-cart session tokens.
 *
 * The cart cookie is a bearer token: whoever holds it owns that cart, and
 * `POST /api/orders` turns a cart into an order. It was previously generated as
 *
 *     `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
 *
 * which is neither unpredictable (Math.random is not a CSPRNG and the
 * timestamp is public) nor authenticated (any string the client sent was
 * accepted as a cart identity).
 *
 * Tokens are now `<uuid>.<hmac>`, signed with AUTH_SECRET. A value the server
 * did not issue fails verification and is discarded.
 */

const COOKIE_NAME = "cart-session";
const SEPARATOR = ".";

/** Cookies issued by the previous scheme. They open a cart until it is moved. */
const LEGACY_PATTERN = /^sess_\d+_[a-z0-9]+$/i;

function hmac(value: string): string {
  return crypto
    .createHmac("sha256", env.AUTH_SECRET)
    .update(value)
    .digest("base64url");
}

/** A new session: the id to store with the cart, and the cookie that proves it. */
export function createCartSession(): { id: string; token: string } {
  const id = crypto.randomUUID();
  return { id, token: `${id}${SEPARATOR}${hmac(id)}` };
}

export interface CartSession {
  /** The stable identifier stored in carts.session_id. */
  id: string;
  /** True for an old, unsigned cookie. See `signOldCart` in cart-context.ts. */
  needsRefresh: boolean;
}

/**
 * Verify a cookie value and return the session id it carries.
 *
 * Returns null for anything unsigned, tampered with, or absent — with one
 * exception: cookies matching the old `sess_...` format are accepted and
 * flagged, so shoppers who already hold one do not lose their cart. That lasts
 * until they open the cart, which gives it a signed id.
 */
export function verifyCartSessionToken(
  token: string | undefined
): CartSession | null {
  if (!token) return null;

  const index = token.lastIndexOf(SEPARATOR);

  if (index <= 0) {
    return LEGACY_PATTERN.test(token)
      ? { id: token, needsRefresh: true }
      : null;
  }

  const id = token.slice(0, index);
  const signature = token.slice(index + 1);
  const expected = hmac(id);

  const given = Buffer.from(signature);
  const want = Buffer.from(expected);

  if (given.length !== want.length) return null;
  if (!crypto.timingSafeEqual(given, want)) return null;

  return { id, needsRefresh: false };
}

export const CART_COOKIE_NAME = COOKIE_NAME;

export const CART_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 60 * 60 * 24 * 30,
  path: "/",
};
