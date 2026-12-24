import { NextRequest, NextResponse } from "next/server";
import { productService } from "@/lib/services/product.service";
import { productListQuerySchema } from "@/lib/validators";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const raw = Object.fromEntries(searchParams.entries());
    const parsed = productListQuerySchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const result = await productService.list(parsed.data);
    return NextResponse.json(result);
  } catch (error) {
    logger.error("[GET /api/products]", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}
