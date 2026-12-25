import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/authz";
import { doctorService } from "@/lib/services/doctor.service";
import { logger } from "@/lib/logger";

const NO_DISCOUNT = { discountPercent: 0, tierName: null };

/**
 * GET /api/doctor/discount?quantity=N — the discount this customer would get on
 * an order of N pieces. Zero for anyone who is not an approved doctor.
 *
 * Asks the same function the order is priced with. This route used to match the
 * brackets itself and took the first that fitted while the order took the best,
 * so the cart could promise a different discount from the one applied.
 */
export async function GET(req: NextRequest) {
  const gate = await requireUser();
  if (!gate.ok) return NextResponse.json(NO_DISCOUNT);

  const quantity = Number(req.nextUrl.searchParams.get("quantity") ?? 1);
  if (!Number.isInteger(quantity) || quantity < 1) {
    return NextResponse.json(NO_DISCOUNT);
  }

  try {
    return NextResponse.json(
      await doctorService.getDiscountForUser(gate.user.id, quantity)
    );
  } catch (error) {
    logger.error("GET /api/doctor/discount error:", error);
    return NextResponse.json(NO_DISCOUNT);
  }
}
