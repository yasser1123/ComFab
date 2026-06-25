import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { productService } from "@/lib/services/product.service";
import { ChevronRight, AlertCircle } from "lucide-react";
import { AddToCartButton } from "@/components/storefront/AddToCartButton";
import { AddToWishlist } from "@/components/storefront/AddToWishlist";
import { ProductImageGallery } from "@/components/storefront/ProductImageGallery";
import {
  ProductJsonLd,
  BreadcrumbJsonLd,
} from "@/components/storefront/JsonLd";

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

  const standardSizes =
    product.sizes?.filter((s) => s.sizeType === "standard") ?? [];

  // Prepare serializable data for the client component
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

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://comfab.example.com";

  return (
    <main className="min-h-screen">
      {/* Structured Data */}
      <ProductJsonLd
        name={product.nameAr || product.name}
        description={product.shortDescriptionAr || product.shortDescription || undefined}
        price={Number(product.basePrice)}
        image={(product.images as string[])?.[0]}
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

      {/* Breadcrumb */}
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-5">
        <nav className="flex items-center gap-2 text-sm text-[var(--outline)]">
          <Link href="/" className="hover:text-[var(--secondary)] transition-colors">الرئيسية</Link>
          <ChevronRight className="h-4 w-4 rotate-180 rtl:rotate-0" />
          <Link href="/products" className="hover:text-[var(--secondary)] transition-colors">المنتجات</Link>
          <ChevronRight className="h-4 w-4 rotate-180 rtl:rotate-0" />
          <span className="text-[var(--on-surface)] font-medium line-clamp-1">{product.nameAr || product.name}</span>
        </nav>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 md:px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Images */}
          <div className="sticky top-24">
            <ProductImageGallery
              images={(product.images as string[]) ?? []}
              alt={product.nameAr || product.name}
            />
          </div>

          {/* Details */}
          <div className="py-4">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h1 className="font-headline text-2xl md:text-3xl font-extrabold text-[var(--on-surface)] leading-tight">
                {product.nameAr || product.name}
              </h1>
              <AddToWishlist productId={product.id} variant="button" />
            </div>

            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-3xl font-headline font-extrabold text-[var(--primary)]">
                {Number(product.basePrice).toLocaleString("ar-EG")}
              </span>
              <span className="text-[var(--outline)]">ج.م</span>
            </div>

            {product.shortDescriptionAr && (
              <p className="text-[var(--on-surface-variant)] leading-relaxed mb-6">{product.shortDescriptionAr}</p>
            )}

            {/* Interactive Add to Cart (Client Component) */}
            <AddToCartButton sizes={sizesForClient} product={productForClient} />

            {/* Custom Measurements (disabled) */}
            <div className="mt-6 p-4 rounded-2xl bg-[var(--surface-container-low)] flex items-center gap-3 opacity-60">
              <AlertCircle className="h-5 w-5 text-[var(--primary)] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[var(--on-surface)]">مقاسات مخصصة</p>
                <p className="text-xs text-[var(--outline)]">هذه الخدمة قيد التطوير وستكون متاحة قريباً</p>
              </div>
              <span className="badge-coming-soon ms-auto shrink-0">قريباً</span>
            </div>

            {/* Description */}
            {product.descriptionAr && (
              <div className="mt-10 pt-8">
                <h2 className="font-headline font-bold mb-4 text-lg text-[var(--on-surface)]">الوصف</h2>
                <p className="text-[var(--on-surface-variant)] leading-loose text-sm whitespace-pre-wrap">{product.descriptionAr}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
