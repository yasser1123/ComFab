import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { products, productSizes } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { sortSizes } from "@/lib/size-order";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const [product] = await db
      .select({ id: products.id, basePrice: products.basePrice })
      .from(products)
      .where(and(eq(products.slug, slug), eq(products.isActive, true)))
      .limit(1);

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const sizes = await db
      .select({
        id: productSizes.id,
        sizeLabel: productSizes.sizeLabel,
        priceModifier: productSizes.priceModifier,
        stockQuantity: productSizes.stockQuantity,
      })
      .from(productSizes)
      .where(
        and(
          eq(productSizes.productId, product.id),
          eq(productSizes.isActive, true)
        )
      );

    return NextResponse.json({ basePrice: product.basePrice, sizes: sortSizes(sizes) });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
