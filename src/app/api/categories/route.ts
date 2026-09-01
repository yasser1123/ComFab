import { NextRequest, NextResponse } from "next/server";
import { categoryService } from "@/lib/services/category.service";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") as "active" | "under_development" | "inactive" | "all" | null;

    const data = await categoryService.listRoots(status ?? "all");
    return NextResponse.json({ data });
  } catch (error) {
    logger.error("[GET /api/categories]", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}
