import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { requireAdminPage } from "@/lib/authz";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { productService } from "@/lib/services/product.service";
import { ProductForm } from "@/components/admin/ProductForm";
import { SizeStock } from "@/components/admin/SizeStock";

async function getActiveCategories() {
  return db
    .select({ id: categories.id, nameAr: categories.nameAr, name: categories.name })
    .from(categories)
    .where(eq(categories.status, "active"));
}

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  await requireAdminPage();
  const { id } = await params;
  const [product, cats] = await Promise.all([
    productService.getById(id),
    getActiveCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild className="h-9 w-9">
          <Link href="/admin/products">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <Heading level={4}>Edit Product</Heading>
          <p className="text-sm text-[var(--outline)] mt-0.5">
            Editing <strong>{product.name}</strong>
          </p>
        </div>
      </div>

      <SizeStock
        sizes={product.sizes.map(({ id, sizeLabel, sku, stockQuantity }) => ({
          id,
          sizeLabel,
          sku,
          stockQuantity,
        }))}
      />
      <ProductForm categories={cats} product={product} />
    </div>
  );
}
