/**
 * Seed Script — Populates the database with mock data for testing.
 *
 * Run with:  npx tsx src/lib/db/seed.ts
 */

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import * as schema from "./schema";
import dotenv from "dotenv";
import { logger } from "@/lib/logger";

dotenv.config();

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

// ─── Mock Data ─────────────────────────────────────────────────────────────────

const CATEGORIES = [
  {
    name: "Burns Treatment",
    nameAr: "علاج الحروق",
    slug: "burns-treatment",
    description: "Pressure garments for post-burn scar management",
    descriptionAr: "ملابس ضاغطة متخصصة لعلاج ندبات الحروق والتعافي بعد الحروق",
    status: "active" as const,
    sortOrder: 1,
  },
  {
    name: "Liposuction Garments",
    nameAr: "ملابس شفط الدهون",
    slug: "liposuction",
    description: "Post-liposuction compression garments",
    descriptionAr: "ملابس ضاغطة مصممة خصيصاً للتعافي بعد عمليات شفط الدهون",
    status: "active" as const,
    sortOrder: 2,
  },
  {
    name: "Cosmetic Surgery",
    nameAr: "الجراحة التجميلية",
    slug: "cosmetic-surgery",
    description: "Post-operative compression for cosmetic procedures",
    descriptionAr: "ملابس ضاغطة لما بعد العمليات التجميلية لتسريع التعافي",
    status: "active" as const,
    sortOrder: 3,
  },
  {
    name: "Varicose Veins",
    nameAr: "دوالي الأوردة",
    slug: "varicose-veins",
    description: "Graduated compression stockings and sleeves",
    descriptionAr: "جوارب وأكمام ضاغطة متدرجة لعلاج دوالي الأوردة",
    status: "active" as const,
    sortOrder: 4,
  },
  {
    name: "Neck Holders",
    nameAr: "دعامات الرقبة",
    slug: "neck-holders",
    description: "Cervical collars and neck support devices",
    descriptionAr: "أطواق عنقية ودعامات متخصصة لدعم الرقبة",
    status: "active" as const,
    sortOrder: 5,
  },
  {
    name: "Hernia Belts",
    nameAr: "أحزمة الفتق",
    slug: "hernia-belts",
    description: "Abdominal support belts for hernia management",
    descriptionAr: "أحزمة دعم البطن لإدارة الفتق",
    status: "under_development" as const,
    comingSoonMessage: "Coming soon! This product line is under development.",
    comingSoonMessageAr: "قريباً! هذا المنتج قيد التطوير حالياً.",
    sortOrder: 6,
  },
];

interface ProductDef {
  name: string;
  nameAr: string;
  slug: string;
  description: string;
  descriptionAr: string;
  shortDescription: string;
  shortDescriptionAr: string;
  basePrice: string;
  sku: string;
  isActive: boolean;
  categorySlug: string;
  sizes: { label: string; modifier: string; stock: number; sku: string }[];
}

const PRODUCTS: ProductDef[] = [
  // === Burns Treatment ===
  {
    name: "Full Body Burn Suit",
    nameAr: "بدلة ضاغطة كاملة للحروق",
    slug: "full-body-burn-suit",
    description:
      "Professional-grade full body pressure garment designed for comprehensive burn scar treatment. Provides uniform medical-grade compression across the entire body to minimize hypertrophic scarring and keloid formation.",
    descriptionAr:
      "بدلة ضاغطة احترافية لكامل الجسم مصممة لعلاج ندبات الحروق الشاملة. توفر ضغطاً طبياً موحداً على كامل الجسم لتقليل التندب الضخامي وتكوين الجُدرة.",
    shortDescription: "Full body pressure garment for burn scar treatment",
    shortDescriptionAr: "بدلة ضاغطة كاملة لعلاج ندبات الحروق — جودة طبية عالية",
    basePrice: "2500",
    sku: "CF-BURN-FB-001",
    isActive: true,
    categorySlug: "burns-treatment",
    sizes: [
      { label: "S", modifier: "0", stock: 15, sku: "CF-BURN-FB-001-S" },
      { label: "M", modifier: "0", stock: 25, sku: "CF-BURN-FB-001-M" },
      { label: "L", modifier: "0", stock: 20, sku: "CF-BURN-FB-001-L" },
      { label: "XL", modifier: "100", stock: 12, sku: "CF-BURN-FB-001-XL" },
      { label: "XXL", modifier: "200", stock: 8, sku: "CF-BURN-FB-001-XXL" },
    ],
  },
  {
    name: "Burn Face Mask",
    nameAr: "قناع ضاغط للوجه للحروق",
    slug: "burn-face-mask",
    description:
      "Custom-fit transparent face mask for burn scar treatment. Allows monitoring of skin condition while providing therapeutic compression.",
    descriptionAr:
      "قناع وجه شفاف مخصص لعلاج ندبات الحروق. يسمح بمراقبة حالة الجلد مع توفير ضغط علاجي مناسب.",
    shortDescription: "Transparent face mask for burn scar compression therapy",
    shortDescriptionAr: "قناع وجه شفاف لعلاج ندبات الحروق بالضغط",
    basePrice: "800",
    sku: "CF-BURN-FM-001",
    isActive: true,
    categorySlug: "burns-treatment",
    sizes: [
      { label: "S", modifier: "0", stock: 20, sku: "CF-BURN-FM-001-S" },
      { label: "M", modifier: "0", stock: 30, sku: "CF-BURN-FM-001-M" },
      { label: "L", modifier: "0", stock: 20, sku: "CF-BURN-FM-001-L" },
    ],
  },
  {
    name: "Burn Gloves",
    nameAr: "قفازات ضاغطة للحروق",
    slug: "burn-gloves",
    description:
      "Medical-grade compression gloves for hand burn treatment. Features individual finger coverage with reinforced seams for durability.",
    descriptionAr:
      "قفازات ضاغطة طبية لعلاج حروق اليد. تتميز بتغطية فردية للأصابع مع خياطة مدعمة للمتانة.",
    shortDescription: "Compression gloves for hand burn scar therapy",
    shortDescriptionAr: "قفازات ضاغطة لعلاج ندبات حروق اليد",
    basePrice: "450",
    sku: "CF-BURN-GL-001",
    isActive: true,
    categorySlug: "burns-treatment",
    sizes: [
      { label: "S", modifier: "0", stock: 40, sku: "CF-BURN-GL-001-S" },
      { label: "M", modifier: "0", stock: 50, sku: "CF-BURN-GL-001-M" },
      { label: "L", modifier: "0", stock: 35, sku: "CF-BURN-GL-001-L" },
      { label: "XL", modifier: "0", stock: 20, sku: "CF-BURN-GL-001-XL" },
    ],
  },

  // === Liposuction ===
  {
    name: "Abdominal Liposuction Garment",
    nameAr: "ملابس شفط دهون البطن",
    slug: "abdominal-lipo-garment",
    description:
      "High-compression abdominal garment for post-liposuction recovery. Features hook-and-eye closure for easy wearing and adjustable compression levels.",
    descriptionAr:
      "كورسيه ضاغط عالي الضغط لمنطقة البطن للتعافي بعد شفط الدهون. يتميز بإغلاق خطافي لسهولة الارتداء ومستويات ضغط قابلة للتعديل.",
    shortDescription: "Post-lipo abdominal compression garment",
    shortDescriptionAr: "كورسيه ضاغط لما بعد شفط دهون البطن",
    basePrice: "1200",
    sku: "CF-LIPO-AB-001",
    isActive: true,
    categorySlug: "liposuction",
    sizes: [
      { label: "S", modifier: "0", stock: 18, sku: "CF-LIPO-AB-001-S" },
      { label: "M", modifier: "0", stock: 30, sku: "CF-LIPO-AB-001-M" },
      { label: "L", modifier: "0", stock: 25, sku: "CF-LIPO-AB-001-L" },
      { label: "XL", modifier: "50", stock: 15, sku: "CF-LIPO-AB-001-XL" },
      { label: "XXL", modifier: "100", stock: 10, sku: "CF-LIPO-AB-001-XXL" },
    ],
  },
  {
    name: "Full Body Liposuction Suit",
    nameAr: "بدلة شفط الدهون الكاملة",
    slug: "full-body-lipo-suit",
    description:
      "Comprehensive full-body compression suit covering torso and both legs. Ideal for patients who had liposuction on multiple areas.",
    descriptionAr:
      "بدلة ضاغطة شاملة لكامل الجسم تغطي الجذع والساقين. مثالية للمرضى الذين خضعوا لشفط الدهون في مناطق متعددة.",
    shortDescription: "Full body compression for multi-area liposuction",
    shortDescriptionAr: "بدلة ضاغطة كاملة لشفط الدهون من مناطق متعددة",
    basePrice: "2800",
    sku: "CF-LIPO-FB-001",
    isActive: true,
    categorySlug: "liposuction",
    sizes: [
      { label: "S", modifier: "0", stock: 10, sku: "CF-LIPO-FB-001-S" },
      { label: "M", modifier: "0", stock: 15, sku: "CF-LIPO-FB-001-M" },
      { label: "L", modifier: "0", stock: 12, sku: "CF-LIPO-FB-001-L" },
      { label: "XL", modifier: "150", stock: 8, sku: "CF-LIPO-FB-001-XL" },
    ],
  },

  // === Cosmetic Surgery ===
  {
    name: "Facelift Compression Garment",
    nameAr: "ملابس ضاغطة لشد الوجه",
    slug: "facelift-garment",
    description:
      "Specially designed chin and facial compression wrap for post-facelift recovery. Soft inner lining prevents irritation while maintaining therapeutic pressure.",
    descriptionAr:
      "لفافة ضاغطة مصممة خصيصاً للذقن والوجه للتعافي بعد عملية شد الوجه. بطانة داخلية ناعمة تمنع التهيج مع الحفاظ على الضغط العلاجي.",
    shortDescription: "Chin & face wrap for post-facelift recovery",
    shortDescriptionAr: "لفافة ضاغطة للوجه والذقن بعد عملية شد الوجه",
    basePrice: "650",
    sku: "CF-COS-FL-001",
    isActive: true,
    categorySlug: "cosmetic-surgery",
    sizes: [
      { label: "S", modifier: "0", stock: 25, sku: "CF-COS-FL-001-S" },
      { label: "M", modifier: "0", stock: 35, sku: "CF-COS-FL-001-M" },
      { label: "L", modifier: "0", stock: 25, sku: "CF-COS-FL-001-L" },
    ],
  },
  {
    name: "Breast Surgery Compression Bra",
    nameAr: "حمالة صدر ضاغطة بعد الجراحة",
    slug: "breast-surgery-bra",
    description:
      "Medical-grade compression bra for post-breast surgery recovery. Wide shoulder straps and front closure for comfort and easy application.",
    descriptionAr:
      "حمالة صدر ضاغطة طبية للتعافي بعد جراحة الثدي. أحزمة كتف عريضة وإغلاق أمامي لراحة وسهولة الاستخدام.",
    shortDescription: "Post-breast surgery compression bra",
    shortDescriptionAr: "حمالة صدر ضاغطة طبية لما بعد جراحة الثدي",
    basePrice: "550",
    sku: "CF-COS-BR-001",
    isActive: true,
    categorySlug: "cosmetic-surgery",
    sizes: [
      { label: "S", modifier: "0", stock: 30, sku: "CF-COS-BR-001-S" },
      { label: "M", modifier: "0", stock: 40, sku: "CF-COS-BR-001-M" },
      { label: "L", modifier: "0", stock: 30, sku: "CF-COS-BR-001-L" },
      { label: "XL", modifier: "50", stock: 15, sku: "CF-COS-BR-001-XL" },
    ],
  },

  // === Varicose Veins ===
  {
    name: "Knee-High Compression Stockings",
    nameAr: "جوارب ضاغطة حتى الركبة",
    slug: "knee-high-stockings",
    description:
      "Class II graduated compression stockings (23-32 mmHg) for varicose vein management. Reinforced toe and heel for extended durability.",
    descriptionAr:
      "جوارب ضاغطة متدرجة من الدرجة الثانية (23-32 ملم زئبقي) لعلاج دوالي الأوردة. مقدمة وكعب مدعم لمتانة طويلة الأمد.",
    shortDescription: "Class II graduated compression stockings",
    shortDescriptionAr: "جوارب ضاغطة متدرجة — درجة ثانية",
    basePrice: "350",
    sku: "CF-VAR-KH-001",
    isActive: true,
    categorySlug: "varicose-veins",
    sizes: [
      { label: "S", modifier: "0", stock: 50, sku: "CF-VAR-KH-001-S" },
      { label: "M", modifier: "0", stock: 60, sku: "CF-VAR-KH-001-M" },
      { label: "L", modifier: "0", stock: 45, sku: "CF-VAR-KH-001-L" },
      { label: "XL", modifier: "0", stock: 30, sku: "CF-VAR-KH-001-XL" },
    ],
  },
  {
    name: "Thigh-High Compression Stockings",
    nameAr: "جوارب ضاغطة حتى الفخذ",
    slug: "thigh-high-stockings",
    description:
      "Full-length thigh-high graduated compression stockings with silicone grip band. Suitable for moderate to severe varicose veins.",
    descriptionAr:
      "جوارب ضاغطة متدرجة بطول كامل حتى الفخذ مع شريط سيليكون مانع للانزلاق. مناسبة للدوالي المتوسطة إلى الشديدة.",
    shortDescription: "Thigh-high stockings with silicone grip band",
    shortDescriptionAr: "جوارب ضاغطة حتى الفخذ مع شريط سيليكون",
    basePrice: "500",
    sku: "CF-VAR-TH-001",
    isActive: true,
    categorySlug: "varicose-veins",
    sizes: [
      { label: "S", modifier: "0", stock: 35, sku: "CF-VAR-TH-001-S" },
      { label: "M", modifier: "0", stock: 45, sku: "CF-VAR-TH-001-M" },
      { label: "L", modifier: "0", stock: 35, sku: "CF-VAR-TH-001-L" },
      { label: "XL", modifier: "30", stock: 20, sku: "CF-VAR-TH-001-XL" },
    ],
  },

  // === Neck Holders ===
  {
    name: "Soft Cervical Collar",
    nameAr: "طوق عنقي ناعم",
    slug: "soft-cervical-collar",
    description:
      "Comfortable soft cervical collar for mild neck injuries and post-operative support. Breathable foam construction with adjustable velcro closure.",
    descriptionAr:
      "طوق عنقي ناعم ومريح لإصابات الرقبة الخفيفة والدعم بعد العمليات. مصنوع من إسفنج قابل للتنفس مع إغلاق فيلكرو قابل للتعديل.",
    shortDescription: "Soft cervical collar for mild neck support",
    shortDescriptionAr: "طوق عنقي ناعم لدعم الرقبة الخفيف",
    basePrice: "280",
    sku: "CF-NECK-SC-001",
    isActive: true,
    categorySlug: "neck-holders",
    sizes: [
      { label: "S", modifier: "0", stock: 40, sku: "CF-NECK-SC-001-S" },
      { label: "M", modifier: "0", stock: 50, sku: "CF-NECK-SC-001-M" },
      { label: "L", modifier: "0", stock: 35, sku: "CF-NECK-SC-001-L" },
    ],
  },
  {
    name: "Rigid Cervical Collar",
    nameAr: "طوق عنقي صلب",
    slug: "rigid-cervical-collar",
    description:
      "Professional-grade rigid cervical collar for moderate to severe neck injuries. Two-piece design allows adjustable chin support and height. Emergency-use approved.",
    descriptionAr:
      "طوق عنقي صلب احترافي لإصابات الرقبة المتوسطة إلى الشديدة. تصميم من قطعتين يسمح بتعديل دعم الذقن والارتفاع. معتمد للاستخدام في حالات الطوارئ.",
    shortDescription: "Rigid two-piece cervical collar",
    shortDescriptionAr: "طوق عنقي صلب من قطعتين — معتمد طبياً",
    basePrice: "420",
    sku: "CF-NECK-RC-001",
    isActive: true,
    categorySlug: "neck-holders",
    sizes: [
      { label: "S", modifier: "0", stock: 30, sku: "CF-NECK-RC-001-S" },
      { label: "M", modifier: "0", stock: 40, sku: "CF-NECK-RC-001-M" },
      { label: "L", modifier: "0", stock: 30, sku: "CF-NECK-RC-001-L" },
      { label: "XL", modifier: "0", stock: 15, sku: "CF-NECK-RC-001-XL" },
    ],
  },
];

// Also seed a guest user for the orders system
const GUEST_USER = {
  id: "00000000-0000-0000-0000-000000000000",
  email: "guest@comfab.com",
  passwordHash: "not-a-real-hash",
  firstName: "Guest",
  lastName: "User",
  role: "customer" as const,
};

// ─── Seed Function ─────────────────────────────────────────────────────────────

async function seed() {
  logger.info("🌱 Starting seed...\n");

  // 1. Seed Guest User (for guest checkout)
  logger.info("👤 Seeding guest user...");
  try {
    await db
      .insert(schema.users)
      .values(GUEST_USER)
      .onConflictDoNothing({ target: schema.users.id });
    logger.info("   ✅ Guest user ready");
  } catch {
    logger.info("   ⚠️  Guest user may already exist, skipping");
  }

  // 2. Seed Categories
  logger.info("\n📁 Seeding categories...");
  const categoryMap: Record<string, string> = {};

  for (const cat of CATEGORIES) {
    try {
      const [created] = await db
        .insert(schema.categories)
        .values(cat)
        .onConflictDoNothing({ target: schema.categories.slug })
        .returning({ id: schema.categories.id });

      if (created) {
        categoryMap[cat.slug] = created.id;
        logger.info(`   ✅ ${cat.nameAr} (${cat.slug})`);
      } else {
        // Already exists, fetch ID
        const [existing] = await db
          .select({ id: schema.categories.id })
          .from(schema.categories)
          .where(
            eq(schema.categories.slug, cat.slug)
          )
          .limit(1);
        if (existing) {
          categoryMap[cat.slug] = existing.id;
          logger.info(`   ⏭️  ${cat.nameAr} (already exists)`);
        }
      }
    } catch (err) {
      const e = err as Error;
      logger.info(`   ⚠️  ${cat.nameAr}: ${e.message?.slice(0, 60)}`);
    }
  }

  // 3. Seed Products + Sizes
  logger.info("\n🛍️ Seeding products...");

  for (const prod of PRODUCTS) {
    const categoryId = categoryMap[prod.categorySlug];
    if (!categoryId) {
      logger.info(`   ⚠️  Skipping ${prod.nameAr} — category not found`);
      continue;
    }

    try {
      const [created] = await db
        .insert(schema.products)
        .values({
          categoryId,
          name: prod.name,
          nameAr: prod.nameAr,
          slug: prod.slug,
          description: prod.description,
          descriptionAr: prod.descriptionAr,
          shortDescription: prod.shortDescription,
          shortDescriptionAr: prod.shortDescriptionAr,
          basePrice: prod.basePrice,
          sku: prod.sku,
          images: [],
          isActive: prod.isActive,
        })
        .onConflictDoNothing({ target: schema.products.slug })
        .returning({ id: schema.products.id });

      if (created) {
        logger.info(`   ✅ ${prod.nameAr} (${prod.sku})`);

        // Insert sizes
        for (const size of prod.sizes) {
          await db
            .insert(schema.productSizes)
            .values({
              productId: created.id,
              sizeLabel: size.label,
              sizeType: "standard",
              priceModifier: size.modifier,
              stockQuantity: size.stock,
              isActive: true,
              sku: size.sku,
            })
            .onConflictDoNothing({ target: schema.productSizes.sku });
        }
        logger.info(`      📏 ${prod.sizes.length} sizes added`);
      } else {
        logger.info(`   ⏭️  ${prod.nameAr} (already exists)`);
      }
    } catch (err) {
      const e = err as Error;
      logger.info(`   ⚠️  ${prod.nameAr}: ${e.message?.slice(0, 80)}`);
    }
  }

  logger.info("\n✨ Seed complete!\n");
  logger.info("Summary:");
  logger.info(`  📁 ${CATEGORIES.length} categories`);
  logger.info(`  🛍️ ${PRODUCTS.length} products`);
  logger.info(
    `  📏 ${PRODUCTS.reduce((sum, p) => sum + p.sizes.length, 0)} product sizes`
  );
  logger.info("\n🚀 You can now browse products at http://localhost:3000/products");
}

seed().catch(console.error);
