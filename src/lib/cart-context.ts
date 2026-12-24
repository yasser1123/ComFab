import type { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { cartService } from "@/lib/services/cart.service";
import {
  CART_COOKIE_NAME,
  CART_COOKIE_OPTIONS,
  createCartSession,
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
  /** The old, unsigned id this cart was found by. */
  oldSessionId?: string;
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

  if (guest?.needsRefresh) {
    // An old cookie opens the cart it has, and never makes one: without a cart it
    // is treated like no cookie, below.
    const cartId = await cartService.findBySession(guest.id);
    if (cartId) return { cartId, oldSessionId: guest.id };
  } else if (guest) {
    const cartId = options.create
      ? await cartService.getOrCreate(undefined, guest.id)
      : await cartService.findBySession(guest.id);
    return { cartId };
  }

  if (!options.create) {
    return { cartId: null };
  }

  const { id, token } = createCartSession();

  return {
    cartId: await cartService.getOrCreate(undefined, id),
    issueToken: token,
  };
}

/**
 * Move a cart that was found by an old cookie to a new, signed one.
 *
 * Only for opening the cart, and only as the last thing before the answer: from
 * here on the old cookie opens nothing, so the new one has to arrive. A request
 * that adds or changes something leaves the cart where it is. The shopper may have
 * sent the next one already, with the old cookie.
 *
 * Several requests can get here together. One of them moves the cart, and only
 * that one may send a cookie: any other id has no cart behind it.
 */
export async function signOldCart(context: CartContext): Promise<CartContext> {
  if (!context.oldSessionId) return context;

  const { id, token } = createCartSession();
  const moved = await cartService.moveSession(context.oldSessionId, id);
  return moved ? { ...context, issueToken: token } : context;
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
