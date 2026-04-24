import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { ProductForm } from "@/components/admin/ProductForm";

async function getActiveCategories() {
  return db
    .select({ id: categories.id, nameAr: categories.nameAr, name: categories.name })
    .from(categories)
    .where(eq(categories.status, "active"));
}

export default async function NewProductPage() {
  const cats = await getActiveCategories();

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
          <Heading level={4}>Add New Product</Heading>
          <p className="text-sm text-[var(--outline)] mt-0.5">
            Fill in the details to create a new product in the catalog
          </p>
        </div>
      </div>

      <ProductForm categories={cats} />
    </div>
  );
}
