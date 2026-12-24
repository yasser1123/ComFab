import type { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { cartService } from "@/lib/services/cart.service";
import {
  CART_COOKIE_NAME,
  CART_COOKIE_OPTIONS,
  createCartSessionToken,
  verifyCartSessionToken,
} from "@/lib/cart-session";
import { logger } from "@/lib/logger";

/**
 * Resolves which cart a request is allowed to act on.
 *
 * Two identities can own a cart, and they are not equivalent:
 *
 *   signed in  -> carts.user_id. Survives cookie loss and device changes,
 *                 and cannot be adopted by presenting a cookie.
 *   anonymous  -> carts.session_id, via a signed cookie.
 *
 * Every cart route goes through here so the precedence is decided in one
 * place. Previously `/api/cart` passed `undefined` for userId unconditionally,
 * so `carts.user_id` was never written by the running application and even a
 * signed-in shopper's cart was owned by nothing but a cookie.
 */
export interface CartContext {
  cartId: string | null;
  /** Set when a cookie must be written back on the response. */
  issueToken?: string;
}

interface Options {
  /** Create a cart if none exists. Reads and mutations should not. */
  create?: boolean;
}

export async function getCartContext(
  req: NextRequest,
  options: Options = {}
): Promise<CartContext> {
  const session = await auth();
  const userId =
    session?.error === "BlockedAccount" ? undefined : session?.user?.id;

  const raw = req.cookies.get(CART_COOKIE_NAME)?.value;
  const guest = verifyCartSessionToken(raw);

  if (userId) {
    // Fold any guest cart into the user's own on first authenticated touch.
    // mergeCarts deletes the guest cart, so this runs once.
    if (guest) {
      try {
        await cartService.mergeCarts(guest.id, userId);
      } catch (error) {
        logger.error("[cart] failed to merge guest cart", { userId, error });
      }
    }

    if (options.create) {
      return { cartId: await cartService.getOrCreate(userId) };
    }

    return { cartId: await cartService.findByUser(userId) };
  }

  if (guest) {
    const cartId = options.create
      ? await cartService.getOrCreate(undefined, guest.id)
      : await cartService.findBySession(guest.id);

    // Re-issue legacy cookies in the signed format.
    return guest.needsRefresh
      ? { cartId, issueToken: createCartSessionToken() }
      : { cartId };
  }

  if (!options.create) {
    return { cartId: null };
  }

  const token = createCartSessionToken();
  const id = verifyCartSessionToken(token)!.id;

  return {
    cartId: await cartService.getOrCreate(undefined, id),
    issueToken: token,
  };
}

/** Attach a freshly issued cart cookie to a response, when one is pending. */
export function applyCartCookie<T extends NextResponse>(
  res: T,
  context: CartContext
): T {
  if (context.issueToken) {
    res.cookies.set(CART_COOKIE_NAME, context.issueToken, CART_COOKIE_OPTIONS);
  }
  return res;
}
