import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { addressService } from "@/lib/services/address.service";
import { createAddressSchema } from "@/lib/validators";
import { logger } from "@/lib/logger";

/**
 * GET /api/account/addresses — List user's shipping addresses.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const addresses = await addressService.list(session.user.id);
  return NextResponse.json({ addresses });
}

/**
 * POST /api/account/addresses — Create a new shipping address.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = createAddressSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const address = await addressService.create(session.user.id, result.data);
    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    logger.error("POST /api/account/addresses error:", error);
    return NextResponse.json(
      { error: "Failed to create address" },
      { status: 500 }
    );
  }
}
