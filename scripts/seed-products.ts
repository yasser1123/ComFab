/**
 * Seed script — adds demo products and sizes for UI testing.
 * Safe to run multiple times (uses onConflictDoNothing on slug/sku unique constraint).
 *
 * Run: npx tsx -r dotenv/config scripts/seed-products.ts
 */

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/lib/db/schema";
import { products, categories, productSizes } from "../src/lib/db/schema";
import { inArray } from "drizzle-orm";

if (!process.env.DATABASE_URL) {
  console.error("❌ DATABASE_URL not set. Create a .env file or set it in your environment.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql, { schema });

const UNSPLASH = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=800&q=80&fit=crop`;

const seedData = [
  {
    slug: "burns-compression-vest",
    name: "Burns Compression Vest",
    nameAr: "سترة ضاغطة لعلاج الحروق",
    shortDescriptionAr:
      "سترة طبية ضاغطة من قماش رباعي الاتجاه مضاد للبكتيريا، مثالية للتعافي من حروق الجذع.",
    descriptionAr:
      "تم تصميمها بالتعاون مع متخصصين في طب الحروق. تتميز بقماش مرن رباعي الاتجاه، وطبقة داخلية مضادة للالتهابات، وتقنية Silverplus المضادة للبكتيريا.",
    basePrice: "1200.00",
    sku: "BRN-VEST-001",
    categorySlug: "burns-garments",
    images: [
      UNSPLASH("1576091160399-112ba8d25d1d"),
      UNSPLASH("1559757148-5c350d0d3c56"),
      UNSPLASH("1505751172876-fa1923c5c528"),
    ],
    sizes: [
      { label: "S", stock: 15 },
      { label: "M", stock: 20 },
      { label: "L", stock: 12 },
      { label: "XL", stock: 8 },
    ],
  },
  {
    slug: "burns-arm-sleeve",
    name: "Burns Arm Compression Sleeve",
    nameAr: "جورب ضاغط للذراع لعلاج الحروق",
    shortDescriptionAr: "جورب ضاغط طبي متدرج الضغط للذراع، يقلل ندوب الحروق ويعزز التعافي.",
    descriptionAr:
      "مصنوع من خليط اللايكرا والنايلون الطبي. يوفر ضغطاً متدرجاً 23-32 mmHg مع طبقة حريرية تمنع الاحتكاك.",
    basePrice: "650.00",
    sku: "BRN-ARM-001",
    categorySlug: "burns-garments",
    images: [UNSPLASH("1571019613454-1cb2f99b2d8b"), UNSPLASH("1576091160399-112ba8d25d1d")],
    sizes: [
      { label: "XS", stock: 10 },
      { label: "S", stock: 18 },
      { label: "M", stock: 14 },
      { label: "L", stock: 9 },
    ],
  },
  {
    slug: "lipo-compression-bodysuit",
    name: "Post-Lipo Compression Bodysuit",
    nameAr: "بدلة ضاغطة لما بعد شفط الدهون",
    shortDescriptionAr: "بدلة طبية ضاغطة كاملة لما بعد عمليات شفط الدهون. تعزز الشكل وتسرع الشفاء.",
    descriptionAr:
      "تغطي البطن والظهر والأرداف. ضغط متدرج من الأسفل للأعلى. حوامل كتف قابلة للفصل وفتحة مريحة أسفل البدلة.",
    basePrice: "1850.00",
    sku: "LIPO-SUIT-001",
    categorySlug: "liposuction",
    images: [
      UNSPLASH("1612349317150-e413f6a5b16d"),
      UNSPLASH("1571019613454-1cb2f99b2d8b"),
      UNSPLASH("1559757148-5c350d0d3c56"),
    ],
    sizes: [
      { label: "S", stock: 10 },
      { label: "M", stock: 16 },
      { label: "L", stock: 12 },
      { label: "XL", stock: 6 },
      { label: "XXL", stock: 4 },
    ],
  },
  {
    slug: "varicose-compression-stockings",
    name: "Varicose Veins Compression Stockings",
    nameAr: "جوارب ضاغطة لعلاج دوالي الأوردة",
    shortDescriptionAr:
      "جوارب طبية ضاغطة درجة 2 (23-32 mmHg) لعلاج دوالي الأوردة والتعب وتورم الساقين.",
    descriptionAr:
      "توفر ضغطاً متدرجاً آمناً يحسن الدورة الدموية ويقلل التعب والألم. مريحة للاستخدام اليومي.",
    basePrice: "480.00",
    sku: "VAR-STCK-001",
    categorySlug: "varicose-veins",
    images: [UNSPLASH("1505751172876-fa1923c5c528"), UNSPLASH("1517836357463-d25dfeac3438")],
    sizes: [
      { label: "S", stock: 25 },
      { label: "M", stock: 30 },
      { label: "L", stock: 20 },
      { label: "XL", stock: 15 },
    ],
  },
  {
    slug: "neck-cervical-collar-soft",
    name: "Soft Cervical Collar",
    nameAr: "دعامة رقبة طبية ناعمة",
    shortDescriptionAr:
      "دعامة رقبة طبية مريحة من الإسفنج الطبي لعلاج آلام الرقبة والإصابات البسيطة.",
    descriptionAr:
      "مصنوعة من إسفنج طبي عالي الكثافة مغطى بقماش قطني ناعم. قابلة للتعديل لجميع أحجام الرقبة.",
    basePrice: "220.00",
    sku: "NECK-COLL-001",
    categorySlug: "neck-holders",
    images: [UNSPLASH("1559757148-5c350d0d3c56")],
    sizes: [
      { label: "S", stock: 20 },
      { label: "M", stock: 25 },
      { label: "L", stock: 15 },
    ],
  },
  {
    slug: "cosmetic-breast-binder",
    name: "Post-Op Breast Compression Binder",
    nameAr: "حزام ضاغط لما بعد عمليات الثدي",
    shortDescriptionAr:
      "حزام طبي ضاغط للصدر لما بعد عمليات التجميل. يدعم التئام الجروح ويعزز نتائج العملية.",
    descriptionAr:
      "مصمم خصيصاً لما بعد عمليات تجميل الثدي. يوفر ضغطاً معتدلاً وثابتاً مع مساحة كافية لتغيير الضمادات.",
    basePrice: "890.00",
    sku: "CSM-BRB-001",
    categorySlug: "cosmetic-surgery",
    images: [UNSPLASH("1612349317150-e413f6a5b16d"), UNSPLASH("1556228578-0d85b1a4d571")],
    sizes: [
      { label: "S", stock: 8 },
      { label: "M", stock: 14 },
      { label: "L", stock: 10 },
      { label: "XL", stock: 5 },
    ],
  },
];

async function main() {
  console.log("🌱 Seeding demo products...\n");

  const slugs = [...new Set(seedData.map((p) => p.categorySlug))];
  const cats = await db
    .select({ id: categories.id, slug: categories.slug })
    .from(categories)
    .where(inArray(categories.slug, slugs));

  const catMap = new Map(cats.map((c) => [c.slug, c.id]));

  for (const seed of seedData) {
    const categoryId = catMap.get(seed.categorySlug);
    if (!categoryId) {
      console.warn(`  ⚠ Category "${seed.categorySlug}" not found — skipping "${seed.nameAr}"`);
      continue;
    }

    const inserted = await db
      .insert(products)
      .values({
        categoryId,
        name: seed.name,
        nameAr: seed.nameAr,
        slug: seed.slug,
        shortDescriptionAr: seed.shortDescriptionAr,
        descriptionAr: seed.descriptionAr,
        basePrice: seed.basePrice,
        sku: seed.sku,
        images: seed.images,
        isActive: true,
      })
      .onConflictDoNothing()
      .returning({ id: products.id });

    if (inserted.length === 0) {
      console.log(`  ↩ Skipped (exists): ${seed.nameAr}`);
      continue;
    }

    const productId = inserted[0].id;

    for (const size of seed.sizes) {
      await db
        .insert(productSizes)
        .values({
          productId,
          sizeLabel: size.label,
          sizeType: "standard",
          priceModifier: "0",
          stockQuantity: size.stock,
          sku: `${seed.sku}-${size.label}`,
          isActive: true,
        })
        .onConflictDoNothing();
    }

    console.log(`  ✓ Inserted: ${seed.nameAr} (${seed.sizes.length} sizes)`);
  }

  console.log("\n✅ Seed complete!");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
