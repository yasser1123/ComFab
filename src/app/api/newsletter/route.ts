import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { db } from "@/lib/db";
import { newsletterSubscribers } from "@/lib/db/schema";
import { newsletterSubscribeSchema } from "@/lib/validators";
import { eq } from "drizzle-orm";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
  const limited = enforceRateLimit(req, "newsletter", 5, 60_000);
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = newsletterSubscribeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { email, categoryId } = parsed.data;

    const [existing] = await db
      .select({ id: newsletterSubscribers.id })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, email))
      .limit(1);

    if (existing) {
      return NextResponse.json({ message: "Already subscribed" });
    }

    await db.insert(newsletterSubscribers).values({
      email,
      categoryId: categoryId ?? null,
      isActive: true,
    });

    return NextResponse.json({ message: "Subscribed successfully" }, { status: 201 });
  } catch (error) {
    logger.error("[POST /api/newsletter]", error);
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 });
  }
}
