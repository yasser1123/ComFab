import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { addressService } from "@/lib/services/address.service";
import { updateAddressSchema } from "@/lib/validators";
import { logger } from "@/lib/logger";

/**
 * PUT /api/account/addresses/[id] — Update a shipping address.
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const parsed = updateAddressSchema.safeParse(
      await req.json().catch(() => null)
    );
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = await addressService.update(id, session.user.id, parsed.data);

    if (!updated) {
      return NextResponse.json(
        { error: "Address not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ address: updated });
  } catch (error) {
    logger.error("PUT /api/account/addresses/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update address" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/account/addresses/[id] — Delete a shipping address.
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const deleted = await addressService.delete(id, session.user.id);

    if (!deleted) {
      return NextResponse.json(
        { error: "Address not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Address deleted" });
  } catch (error) {
    logger.error("DELETE /api/account/addresses/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete address" },
      { status: 500 }
    );
  }
}
