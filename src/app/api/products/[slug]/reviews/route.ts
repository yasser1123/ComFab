import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { productReviews, products, users } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { createReviewSchema } from "@/lib/validators";
import { logger } from "@/lib/logger";

/**
 * GET /api/products/[slug]/reviews
 * Returns approved reviews for a product identified by slug.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  // Resolve product id from slug
  const [product] = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.slug, slug))
    .limit(1);

  if (!product) {
    return NextResponse.json({ error: "المنتج غير موجود" }, { status: 404 });
  }

  try {
    const rows = await db
      .select({
        id: productReviews.id,
        rating: productReviews.rating,
        comment: productReviews.comment,
        createdAt: productReviews.createdAt,
        userName: users.name,
        userImage: users.image,
      })
      .from(productReviews)
      .innerJoin(users, eq(productReviews.userId, users.id))
      .where(
        and(
          eq(productReviews.productId, product.id),
          eq(productReviews.isApproved, true)
        )
      )
      .orderBy(desc(productReviews.createdAt));

    const reviews = rows.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
      user: { name: r.userName, image: r.userImage },
    }));

    return NextResponse.json(reviews);
  } catch (err) {
    logger.error("[reviews/GET]", err);
    return NextResponse.json({ error: "فشل تحميل التقييمات" }, { status: 500 });
  }
}

/**
 * POST /api/products/[slug]/reviews
 * Creates a new review (pending admin approval). Requires auth.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "يجب تسجيل الدخول أولاً" }, { status: 401 });
  }

  const { slug } = await params;

  const [product] = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.slug, slug))
    .limit(1);

  if (!product) {
    return NextResponse.json({ error: "المنتج غير موجود" }, { status: 404 });
  }

  // Check for duplicate review
  const [existing] = await db
    .select({ id: productReviews.id })
    .from(productReviews)
    .where(
      and(
        eq(productReviews.productId, product.id),
        eq(productReviews.userId, session.user.id)
      )
    )
    .limit(1);

  if (existing) {
    return NextResponse.json(
      { error: "لقد قمت بتقييم هذا المنتج مسبقاً" },
      { status: 409 }
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  const parsed = createReviewSchema.safeParse(raw);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "التقييم يجب أن يكون رقماً صحيحاً بين 1 و 5" },
      { status: 400 }
    );
  }

  const { rating, comment } = parsed.data;

  try {
    const [review] = await db
      .insert(productReviews)
      .values({
        productId: product.id,
        userId: session.user.id,
        rating,
        comment: comment || null,
        isApproved: false,
      })
      .returning();

    revalidateTag("products", "max");

    return NextResponse.json(
      { id: review.id, message: "تم إرسال تقييمك وسيظهر بعد المراجعة" },
      { status: 201 }
    );
  } catch (err) {
    logger.error("[reviews/POST]", err);
    return NextResponse.json({ error: "فشل إرسال التقييم" }, { status: 500 });
  }
}
