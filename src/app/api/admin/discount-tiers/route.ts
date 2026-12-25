import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { discountTierService } from "@/lib/services/discount-tier.service";
import { discountTierSchema, updateDiscountTierSchema } from "@/lib/validators";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tiers = await discountTierService.list();
    return NextResponse.json({ tiers });
  } catch (error) {
    logger.error("Failed to list discount tiers:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = discountTierSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const tier = await discountTierService.create(parsed.data);
    return NextResponse.json({ success: true, tier }, { status: 201 });
  } catch (error) {
    logger.error("Failed to create discount tier:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { id, ...data } = body;

    if (!id) {
      return NextResponse.json({ error: "Tier ID is required" }, { status: 400 });
    }

    const parsed = updateDiscountTierSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = await discountTierService.update(id, parsed.data);
    return NextResponse.json({ success: true, tier: updated });
  } catch (error) {
    logger.error("Failed to update discount tier:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "Tier ID is required" }, { status: 400 });
    }

    await discountTierService.delete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete tier";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
