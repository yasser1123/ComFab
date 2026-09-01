import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { auth } from "@/lib/auth";
import { adminService } from "@/lib/services/admin.service";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { logger } from "@/lib/logger";

/**
 * GET /api/admin/categories — List all categories (admin).
 */
export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const categories = await adminService.getAllCategories();
    return NextResponse.json({ categories });
  } catch (error) {
    logger.error("GET /api/admin/categories error:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/categories — Update category status.
 * Body: { categoryId, status }
 */
export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { categoryId, status } = await req.json();

    if (!categoryId || !status) {
      return NextResponse.json(
        { error: "categoryId and status are required" },
        { status: 400 }
      );
    }

    const validStatuses = ["active", "under_development", "inactive"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status" },
        { status: 400 }
      );
    }

    const updated = await adminService.updateCategoryStatus(categoryId, status);

    if (!updated) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    revalidateTag("categories", "max");
    return NextResponse.json({ category: updated });
  } catch (error) {
    logger.error("PUT /api/admin/categories error:", error);
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/categories — Create a new category.
 * Body: { name, nameAr, slug, description?, descriptionAr?, parentId?, imageUrl?, sortOrder?, status? }
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { name, nameAr, slug, description, descriptionAr, parentId, imageUrl, sortOrder, status } = body;

    if (!name || !nameAr || !slug) {
      return NextResponse.json(
        { error: "name, nameAr, and slug are required" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(categories)
      .values({
        name,
        nameAr,
        slug,
        description: description || null,
        descriptionAr: descriptionAr || null,
        parentId: parentId || null,
        imageUrl: imageUrl || null,
        sortOrder: sortOrder ?? 0,
        status: status || "active",
      })
      .returning();

    revalidateTag("categories", "max");
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error: unknown) {
    logger.error("POST /api/admin/categories error:", error);

    // Check for unique constraint violation on slug
    const message = error instanceof Error ? error.message : "";
    if (message.includes("unique") || message.includes("duplicate")) {
      return NextResponse.json(
        { error: "A category with that slug already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/categories — Remove a category.
 * Body: { categoryId }
 */
export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { categoryId } = await req.json();

    if (!categoryId) {
      return NextResponse.json(
        { error: "categoryId is required" },
        { status: 400 }
      );
    }

    const [deleted] = await db
      .delete(categories)
      .where(eq(categories.id, categoryId))
      .returning();

    if (!deleted) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    revalidateTag("categories", "max");
    return NextResponse.json({ deleted: true, category: deleted });
  } catch (error: unknown) {
    logger.error("DELETE /api/admin/categories error:", error);

    const message = error instanceof Error ? error.message : "";
    if (message.includes("foreign key") || message.includes("violates")) {
      return NextResponse.json(
        { error: "Cannot delete category — it still has products assigned to it. Remove or reassign products first." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}

