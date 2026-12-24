import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { productService } from "@/lib/services/product.service";
import { db } from "@/lib/db";
import { productReviews, users } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import {
  ChevronRight,
  AlertCircle,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { AddToCartButton } from "@/components/storefront/AddToCartButton";
import { AddToWishlist } from "@/components/storefront/AddToWishlist";
import { ProductImageGallery } from "@/components/storefront/ProductImageGallery";
import { ProductReviews } from "@/components/storefront/ProductReviews";
import { ProductJsonLd, BreadcrumbJsonLd } from "@/components/storefront/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await productService.getBySlug(slug);
    if (!product) return { title: "منتج غير موجود" };

    const title = product.nameAr || product.name;
    const description =
      product.shortDescriptionAr ||
      product.shortDescription ||
      `${title} — ملابس طبية ضاغطة من كومفاب`;
    const images =
      product.images && (product.images as string[]).length > 0
        ? [(product.images as string[])[0]]
        : [];

    return {
      title,
      description,
      openGraph: {
        title: `${title} | ComFab`,
        description,
        images,
        type: "website",
      },
    };
  } catch {
    return { title: "منتج" };
  }
}

async function getProductReviews(productId: string) {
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
          eq(productReviews.productId, productId),
          eq(productReviews.isApproved, true)
        )
      )
      .orderBy(desc(productReviews.createdAt));

    return rows.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
      user: {
        name: r.userName,
        image: r.userImage,
      },
    }));
  } catch {
    return [];
  }
}

// Clinical specifications accordion items (Arabic)
const clinicalSpecs = [
  {
    id: "material",
    title: "المادة والتقنية",
    content:
      "تُصنع منتجاتنا من أقمشة طبية عالية الجودة رباعية الاتجاه مقاومة للبكتيريا ومضادة للميكروبات، مع ضمان الراحة الكاملة وسهولة التنفس طوال فترة الاستخدام.",
  },
  {
    id: "design",
    title: "فلسفة التصميم",
    content:
      "صُممت كل قطعة بالتعاون مع متخصصين طبيين لضمان توافق الضغط السريري مع أقصى درجات الراحة. التصميم العلمي المدروس يعزز الشفاء ويسرّع عملية التعافي.",
  },
  {
    id: "care",
    title: "العناية والديمومة",
    content:
      "يمكن غسل المنتج بالغسالة على درجة حرارة 40°م دون فقدان خصائصه الطبية. مصمم ليدوم طويلاً مع الحفاظ على كفاءة الضغط السريري عبر مئات دورات الغسيل.",
  },
];

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let product;
  try {
    product = await productService.getBySlug(slug);
  } catch {
    product = null;
  }

  if (!product) notFound();

  const [reviews] = await Promise.all([getProductReviews(product.id)]);

  const standardSizes = product.sizes?.filter((s) => s.sizeType === "standard") ?? [];
  const sizesForClient = standardSizes.map((s) => ({
    id: s.id,
    sizeLabel: s.sizeLabel,
    priceModifier: s.priceModifier,
    stockQuantity: s.stockQuantity,
  }));
  const productForClient = {
    name: product.name,
    nameAr: product.nameAr,
    slug: product.slug,
    basePrice: product.basePrice,
    images: (product.images as string[]) ?? [],
  };

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0;

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://comfab.example.com";

  return (
    <main className="min-h-screen" dir="rtl">
      {/* Structured Data */}
      <ProductJsonLd
        name={product.nameAr || product.name}
        description={product.shortDescriptionAr || product.shortDescription || undefined}
        price={Number(product.basePrice)}
        image={
          product.images[0] && new URL(product.images[0], baseUrl).href
        }
        url={`${baseUrl}/products/${product.slug}`}
        availability={standardSizes.some((s) => s.stockQuantity > 0) ? "InStock" : "OutOfStock"}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "الرئيسية", url: baseUrl },
          { name: "المنتجات", url: `${baseUrl}/products` },
          { name: product.nameAr || product.name, url: `${baseUrl}/products/${product.slug}` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-24 pb-20">
        {/* ── Top: Image + Info ─────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-20">
          {/* Left: Image Gallery — col-span-7 like stitch */}
          <div className="lg:col-span-7">
            <div className="sticky top-24">
              <ProductImageGallery
                images={(product.images as string[]) ?? []}
                alt={product.nameAr || product.name}
                badges={product.tags?.map((t) => t.tag) ?? []}
              />
            </div>
          </div>

          {/* Right: Product Info — glass card like stitch */}
          <div className="lg:col-span-5">
            <div className="backdrop-blur-md bg-white/70 border border-white/20 rounded-3xl p-8 md:p-10 shadow-[0_40px_60px_-15px_rgba(0,0,0,0.06)]">
              {/* Breadcrumb inside card */}
              <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[var(--outline)] mb-6">
                <Link href="/products" className="hover:text-[var(--primary)] transition-colors">
                  المنتجات
                </Link>
                <ChevronRight className="h-3 w-3 rtl:rotate-0 ltr:rotate-180 opacity-40" />
                <span className="text-[var(--on-surface)]">{product.nameAr || product.name}</span>
              </nav>

              {/* Title */}
              <div className="flex items-start justify-between gap-3 mb-5">
                <h1 className="font-heading text-3xl md:text-4xl font-extrabold text-[var(--on-surface)] leading-tight tracking-tight">
                  {product.nameAr || product.name}
                </h1>
                <AddToWishlist productId={product.id} variant="button" />
              </div>

              {/* Price + Rating */}
              <div className="flex items-center gap-4 mb-6">
                <div className="text-3xl font-heading font-extrabold text-[var(--primary)]">
                  {Number(product.basePrice).toLocaleString("ar-EG")}
                  <span className="text-base font-normal text-[var(--outline)] ms-1">ج.م</span>
                </div>
                {reviews.length > 0 && (
                  <>
                    <div className="h-5 w-px bg-[var(--outline-variant)]/30" />
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-[var(--on-surface)]">
                        {avgRating.toFixed(1)}
                      </span>
                      <span className="text-xs text-[var(--outline)]">
                        ({reviews.length} تقييم)
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Short description */}
              {product.shortDescriptionAr && (
                <p className="text-[var(--on-surface-variant)] leading-relaxed text-base mb-8">
                  {product.shortDescriptionAr}
                </p>
              )}

              {/* Add to cart (size selector inside) */}
              <AddToCartButton sizes={sizesForClient} product={productForClient} />

              {/* Custom Measurements — coming soon */}
              <div className="mt-4 p-4 rounded-2xl bg-[var(--surface-container-low)] flex items-center gap-3 opacity-70">
                <AlertCircle className="h-5 w-5 text-[var(--primary)] shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-[var(--on-surface)]">مقاسات مخصصة</p>
                  <p className="text-xs text-[var(--outline)]">هذه الخدمة قيد التطوير وستكون متاحة قريباً</p>
                </div>
                <span className="badge-coming-soon ms-auto shrink-0">قريباً</span>
              </div>

              {/* Trust badges */}
              <div className="mt-8 pt-6 border-t border-[var(--outline-variant)]/20 flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-[var(--secondary)]" />
                  <span className="text-xs font-medium text-[var(--on-surface-variant)]">
                    توصيل سريع
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[var(--secondary)]" />
                  <span className="text-xs font-medium text-[var(--on-surface-variant)]">
                    منتج طبي معتمد
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom: Specs + Reviews ────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
          {/* Clinical Specifications — col-span-7 */}
          <div className="lg:col-span-7">
            <h3 className="font-heading text-2xl font-bold tracking-tight text-[var(--on-surface)] mb-6">
              المواصفات التقنية
            </h3>
            <div className="space-y-3">
              {clinicalSpecs.map((spec, i) => (
                <SpecAccordion key={spec.id} spec={spec} defaultOpen={i === 0} />
              ))}
              {/* Full description if available */}
              {product.descriptionAr && (
                <SpecAccordion
                  spec={{ id: "full", title: "الوصف الكامل", content: product.descriptionAr }}
                  defaultOpen={false}
                />
              )}
            </div>
          </div>

          {/* Customer Reviews — col-span-5 */}
          <div className="lg:col-span-5">
            <ProductReviews productSlug={product.slug} initialReviews={reviews} />
          </div>
        </div>
      </div>
    </main>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Collapsible accordion item (server component with CSS-only toggle)
// ──────────────────────────────────────────────────────────────────────────────
function SpecAccordion({
  spec,
  defaultOpen,
}: {
  spec: { id: string; title: string; content: string };
  defaultOpen: boolean;
}) {
  return (
    <details
      open={defaultOpen}
      className="group backdrop-blur-md bg-white/60 border border-white/20 rounded-2xl overflow-hidden shadow-sm"
    >
      <summary className="flex items-center justify-between w-full px-7 py-5 cursor-pointer list-none select-none">
        <span className="font-bold text-base text-[var(--on-surface)]">{spec.title}</span>
        <span className="text-[var(--outline)] transition-transform duration-200 group-open:rotate-180">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </summary>
      <div className="px-7 pb-6 text-[var(--on-surface-variant)] leading-relaxed text-sm">
        {spec.content}
      </div>
    </details>
  );
}
