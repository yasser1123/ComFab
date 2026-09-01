import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { addressService } from "@/lib/services/address.service";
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
    const body = await req.json();
    const updated = await addressService.update(id, session.user.id, body);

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
