import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/authz";
import { logger } from "@/lib/logger";
import { NotEnoughStockError, productService } from "@/lib/services/product.service";
import { stockChangeSchema } from "@/lib/validators";

const idSchema = z.uuid();

/**
 * POST /api/admin/product-sizes/[id]/stock — add units, or take some away.
 * Body: { change } such as 5 or -2. Never the new total.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const { id } = await params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Size not found" }, { status: 404 });
  }

  const parsed = stockChangeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Enter a whole number of units, up to 10,000",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  try {
    const size = await productService.changeStock(id, parsed.data.change);
    if (!size) {
      return NextResponse.json({ error: "Size not found" }, { status: 404 });
    }
    return NextResponse.json({ stockQuantity: size.stockQuantity });
  } catch (error) {
    if (error instanceof NotEnoughStockError) {
      return NextResponse.json(
        { error: error.message, available: error.available },
        { status: 409 }
      );
    }

    logger.error("POST /api/admin/product-sizes/[id]/stock error:", error);
    return NextResponse.json(
      { error: "Failed to change the stock" },
      { status: 500 }
    );
  }
}
