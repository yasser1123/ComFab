import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { auth } from "@/lib/auth";
import { productService } from "@/lib/services/product.service";
import { createProductSchema, updateProductSchema } from "@/lib/validators";
import { z } from "zod";
import { logger } from "@/lib/logger";

/**
 * GET /api/admin/products — List all products for admin (with category join).
 */
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || undefined;
    const categoryId = searchParams.get("categoryId") || undefined;

    const result = await productService.listAdmin({ page, limit, search, categoryId });
    return NextResponse.json(result);
  } catch (error) {
    logger.error("GET /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/products — Create a new product.
 * Body: product data + optional sizes[] and tags[]
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();

    // Extended schema with sizes and tags
    const extendedSchema = createProductSchema.extend({
      sizes: z.array(z.object({
        sizeLabel: z.string().min(1),
        sizeType: z.enum(["standard", "custom"]).default("standard"),
        priceModifier: z.string().default("0"),
        stockQuantity: z.number().int().min(0).default(0),
        sku: z.string().min(1),
      })).optional(),
      tags: z.array(z.string()).optional(),
    });

    const parsed = extendedSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const product = await productService.create(parsed.data);
    revalidateTag("products", "max");
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    logger.error("POST /api/admin/products error:", error);
    // Handle unique constraint violations
    const message = error instanceof Error ? error.message : "Failed to create product";
    if (message.includes("unique") || message.includes("duplicate")) {
      return NextResponse.json(
        { error: "A product with that slug or SKU already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/products — Update an existing product.
 * Body: { id, ...fields }
 */
export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { id, ...fields } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    const parsed = updateProductSchema.safeParse(fields);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await productService.update(id, parsed.data);

    if (!updated) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    revalidateTag("products", "max");
    return NextResponse.json({ product: updated });
  } catch (error) {
    logger.error("PUT /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/products — Delete a product.
 * Body: { id }
 */
export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    const deleted = await productService.remove(id);

    if (!deleted) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    revalidateTag("products", "max");
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("DELETE /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
