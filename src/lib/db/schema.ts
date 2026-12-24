import {
  pgTable,
  uuid,
  text,
  varchar,
  boolean,
  integer,
  decimal,
  timestamp,
  jsonb,
  pgEnum,
  uniqueIndex,
  index,
  primaryKey,
  check,
} from "drizzle-orm/pg-core";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import type { AdapterAccountType } from "next-auth/adapters";

// ─── Enums ────────────────────────────────────────────────────────────────────

export const userRoleEnum = pgEnum("user_role", ["customer", "doctor", "admin"]);

export const doctorVerificationStatusEnum = pgEnum("doctor_verification_status", [
  "pending",
  "under_review",
  "approved",
  "rejected",
]);

export const categoryStatusEnum = pgEnum("category_status", [
  "active",
  "under_development",
  "inactive",
]);

export const sizeTypeEnum = pgEnum("size_type", ["standard", "custom"]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "paid",
  "failed",
  "refunded",
]);

export const storyStatusEnum = pgEnum("story_status", [
  "draft",
  "published",
  "archived",
]);

export const videoCategoryEnum = pgEnum("video_category", [
  "care",
  "usage",
  "medical",
  "general",
]);

export const couponTypeEnum = pgEnum("coupon_type", ["percentage", "fixed"]);

export const measurementStatusEnum = pgEnum("measurement_status", [
  "submitted",
  "under_review",
  "approved",
  "rejected",
]);

export const analyticsEventTypeEnum = pgEnum("analytics_event_type", [
  "page_view",
  "search",
  "add_to_cart",
  "remove_from_cart",
  "checkout_start",
  "purchase",
  "video_view",
]);

// ─── Users ────────────────────────────────────────────────────────────────────

export const users = pgTable("users", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text("name"),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  phone: varchar("phone", { length: 20 }),
  role: userRoleEnum("role").notNull().default("customer"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
});

// ─── NextAuth Tables ──────────────────────────────────────────────────────────

export const accounts = pgTable(
  "accounts",
  {
    userId: uuid("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
);

// NOTE: `sessions`, `verificationTokens` and `authenticators` are required by
// DrizzleAdapter and are never written by this application.
//
// src/lib/auth.ts sets `session: { strategy: "jwt" }`, so the adapter keeps no
// database sessions. There is no email-verification flow, so no verification
// tokens are issued. There is no WebAuthn code, so no authenticators are
// registered. They are declared because the adapter's type requires the full
// set; do not read from them expecting data.

export const sessions = pgTable("sessions", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: uuid("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationTokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })]
);

export const authenticators = pgTable(
  "authenticators",
  {
    credentialID: text("credentialID").notNull().unique(),
    userId: uuid("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    providerAccountId: text("providerAccountId").notNull(),
    credentialPublicKey: text("credentialPublicKey").notNull(),
    counter: integer("counter").notNull(),
    credentialDeviceType: text("credentialDeviceType").notNull(),
    credentialBackedUp: boolean("credentialBackedUp").notNull(),
    transports: text("transports"),
  },
  (authenticator) => [
    primaryKey({ columns: [authenticator.userId, authenticator.credentialID] }),
  ]
);

// ─── Addresses ────────────────────────────────────────────────────────────────

export const addresses = pgTable(
  "addresses",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    label: varchar("label", { length: 50 }).notNull().default("home"),
    line1: text("line1").notNull(),
    line2: text("line2"),
    city: text("city").notNull(),
    state: text("state"),
    zip: varchar("zip", { length: 20 }),
    country: text("country").notNull().default("Egypt"),
    isDefault: boolean("is_default").notNull().default(false),
  },
  (table) => [index("addresses_user_idx").on(table.userId)]
);

// ─── Categories ───────────────────────────────────────────────────────────────

export const categories = pgTable(
  "categories",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    // Self-reference. The return type annotation is required: without it
    // TypeScript cannot resolve `categories` while it is still being defined,
    // which is why this was originally left as a bare column with no foreign
    // key at all.
    parentId: uuid("parent_id").references((): AnyPgColumn => categories.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    nameAr: text("name_ar").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    descriptionAr: text("description_ar"),
    imageUrl: text("image_url"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: categoryStatusEnum("status").notNull().default("active"),
    comingSoonMessage: text("coming_soon_message"),
    comingSoonMessageAr: text("coming_soon_message_ar"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("categories_parent_idx").on(table.parentId)]
);

// ─── Products ─────────────────────────────────────────────────────────────────

export const products = pgTable(
  "products",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id),
    name: text("name").notNull(),
    nameAr: text("name_ar").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    descriptionAr: text("description_ar"),
    shortDescription: text("short_description"),
    shortDescriptionAr: text("short_description_ar"),
    basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
    sku: varchar("sku", { length: 50 }).notNull().unique(),
    images: jsonb("images").$type<string[]>().notNull().default([]),
    isActive: boolean("is_active").notNull().default(true),
    sizingCustomizable: boolean("sizing_customizable")
      .notNull()
      .default(false),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("products_category_idx").on(table.categoryId),
    index("products_active_idx").on(table.isActive),
  ]
);

// ─── Product Sizes ────────────────────────────────────────────────────────────

export const productSizes = pgTable(
  "product_sizes",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sizeLabel: varchar("size_label", { length: 20 }).notNull(),
    sizeType: sizeTypeEnum("size_type").notNull().default("standard"),
    measurements: jsonb("measurements").$type<Record<string, string>>(),
    priceModifier: decimal("price_modifier", {
      precision: 10,
      scale: 2,
    })
      .notNull()
      .default("0"),
    stockQuantity: integer("stock_quantity").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    sku: varchar("sku", { length: 60 }).notNull().unique(),
  },
  (table) => [
    index("product_sizes_product_idx").on(table.productId),
    // The last line of defence against selling what is not there. The order
    // transaction already checks, but any other code that writes stock is held
    // to the same rule by the database.
    check("product_sizes_stock_not_negative", sql`${table.stockQuantity} >= 0`),
  ]
);

// ─── Product Tags ─────────────────────────────────────────────────────────────

export const productTags = pgTable(
  "product_tags",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    tag: varchar("tag", { length: 100 }).notNull(),
  },
  (table) => [
    index("product_tags_product_idx").on(table.productId),
    // productListQuerySchema accepts a `tags` filter; without this, resolving
    // it is a sequential scan.
    index("product_tags_tag_idx").on(table.tag),
  ]
);

// ─── Product Reviews ──────────────────────────────────────────────────────────

export const productReviews = pgTable(
  "product_reviews",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // Range is enforced in the database as well as in the validator: reviews
    // can be written by any code path (seed script, admin tooling, a future
    // import), and a 1-5 star rating that can hold 999 is not a rating.
    rating: integer("rating").notNull(),
    comment: text("comment"),
    isApproved: boolean("is_approved").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("product_reviews_product_idx").on(table.productId),
    check("product_reviews_rating_range", sql`${table.rating} between 1 and 5`),
  ]
);

// ─── Success Stories ──────────────────────────────────────────────────────────

export const successStories = pgTable(
  "success_stories",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    title: text("title").notNull(),
    titleAr: text("title_ar").notNull(),
    excerpt: text("excerpt"),
    excerptAr: text("excerpt_ar"),
    fullStory: text("full_story"),
    fullStoryAr: text("full_story_ar"),
    beforeImages: jsonb("before_images").$type<string[]>().notNull().default([]),
    afterImages: jsonb("after_images").$type<string[]>().notNull().default([]),
    patientName: text("patient_name"),
    isAnonymous: boolean("is_anonymous").notNull().default(true),
    patientQuote: text("patient_quote"),
    patientQuoteAr: text("patient_quote_ar"),
    categoryId: uuid("category_id").references(() => categories.id),
    productSlugs: jsonb("product_slugs").$type<string[]>().default([]),
    status: storyStatusEnum("status").notNull().default("draft"),
    consentGiven: boolean("consent_given").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    treatmentDate: timestamp("treatment_date"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("success_stories_category_idx").on(table.categoryId)]
);

// ─── Carts ────────────────────────────────────────────────────────────────────

export const carts = pgTable(
  "carts",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    sessionId: text("session_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // One cart per identity. getOrCreate does a read-then-insert, so without
    // these two concurrent first-adds create two carts and one of them
    // silently stops being the cart the order is built from.
    //
    // Partial rather than plain: a guest cart has a null user_id and a user
    // cart has a null session_id, and a unique index must not treat all those
    // nulls as a single conflicting value.
    uniqueIndex("carts_session_unique_idx")
      .on(table.sessionId)
      .where(sql`${table.sessionId} is not null`),
    uniqueIndex("carts_user_unique_idx")
      .on(table.userId)
      .where(sql`${table.userId} is not null`),
  ]
);

export const cartItems = pgTable(
  "cart_items",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    cartId: uuid("cart_id")
      .notNull()
      .references(() => carts.id, { onDelete: "cascade" }),
    sizeId: uuid("size_id")
      .notNull()
      .references(() => productSizes.id),
    quantity: integer("quantity").notNull().default(1),
  },
  (table) => [
    // One line per size. "Add to cart" relies on it to add to the line that is
    // there, and it also serves every lookup by cart.
    uniqueIndex("cart_items_cart_size_idx").on(table.cartId, table.sizeId),
  ]
);

// ─── Orders ───────────────────────────────────────────────────────────────────

export const orders = pgTable(
  "orders",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    orderNumber: varchar("order_number", { length: 30 }).notNull().unique(),
    status: orderStatusEnum("status").notNull().default("pending"),
    subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
    shippingCost: decimal("shipping_cost", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    // Always written as 0. orderService.create has no tax rule; the column
    // exists so adding one later does not require a migration mid-launch.
    tax: decimal("tax", { precision: 10, scale: 2 }).notNull().default("0"),
    // Amount taken off `subtotal` before shipping and tax. Stored rather than
    // derived so that `total` is always reconstructible from the row:
    //   total = subtotal - discountTotal + shippingCost + tax
    discountTotal: decimal("discount_total", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    // Which doctor profile earned the discount, when one applied. Attribution
    // lives here so a single order answers "who was this discounted for"
    // without going through the monthly usage roll-up.
    discountDoctorProfileId: uuid("discount_doctor_profile_id"),
    total: decimal("total", { precision: 10, scale: 2 }).notNull(),
    shippingAddressId: uuid("shipping_address_id").references(
      () => addresses.id
    ),
    // Contact details captured at checkout. Snapshotted onto the order rather
    // than read back through `users`, because this is who to call about THIS
    // delivery — a later profile edit must not rewrite the contact details of
    // an order already out for delivery. Same reasoning as the *_snapshot
    // columns on order_items.
    customerName: varchar("customer_name", { length: 120 }),
    customerPhone: varchar("customer_phone", { length: 30 }),
    paymentMethod: varchar("payment_method", { length: 50 }),
    paymentStatus: paymentStatusEnum("payment_status")
      .notNull()
      .default("pending"),
    // Unused: no Paymob integration exists. `PAYMOB_*` environment variables
    // are declared and read by nothing, and checkout is cash-on-delivery only
    // (see paymentMethodSchema). Reserved for that work.
    paymobOrderId: text("paymob_order_id"),
    // Supplied by the checkout client, one value per checkout attempt, so that
    // a repeated submit returns the first order instead of creating another.
    idempotencyKey: varchar("idempotency_key", { length: 100 }),
    // Whether this order took units out of stock and still holds them. False
    // for orders placed before stock was tracked: cancelling one of those must
    // not add units that were never taken.
    stockReserved: boolean("stock_reserved").notNull().default(false),
    trackingNumber: text("tracking_number"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("orders_user_idx").on(table.userId),
    index("orders_status_idx").on(table.status),
    // Postgres permits many NULLs in a unique index, so orders created without
    // a key (admin tooling, backfills) are unaffected.
    uniqueIndex("orders_idempotency_key_idx").on(table.idempotencyKey),
  ]
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    sizeId: uuid("size_id").references(() => productSizes.id),
    productNameSnapshot: text("product_name_snapshot").notNull(),
    sizeLabelSnapshot: varchar("size_label_snapshot", { length: 20 }),
    unitPriceSnapshot: decimal("unit_price_snapshot", {
      precision: 10,
      scale: 2,
    }).notNull(),
    quantity: integer("quantity").notNull(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)]
);

// ─── Wishlists ────────────────────────────────────────────────────────────────

export const wishlists = pgTable(
  "wishlists",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("wishlists_user_product_idx").on(
      table.userId,
      table.productId
    ),
    // The composite above is ordered (userId, productId), so it serves
    // "this user's wishlist" but not "who wishlisted this product".
    index("wishlists_product_idx").on(table.productId),
  ]
);

// ─── Educational Videos ──────────────────────────────────────────────────────

export const educationalVideos = pgTable("educational_videos", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull(),
  description: text("description"),
  descriptionAr: text("description_ar"),
  videoUrl: text("video_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  categoryId: uuid("category_id").references(() => categories.id),
  videoCategory: videoCategoryEnum("video_category")
    .notNull()
    .default("general"),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(false),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Analytics Events ─────────────────────────────────────────────────────────

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: uuid("user_id").references(() => users.id),
    sessionId: text("session_id"),
    eventType: analyticsEventTypeEnum("event_type").notNull(),
    eventData: jsonb("event_data").$type<Record<string, unknown>>(),
    pageUrl: text("page_url"),
    referrer: text("referrer"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("analytics_events_type_idx").on(table.eventType),
    index("analytics_events_created_idx").on(table.createdAt),
    // The table most likely to become the largest here, and the only
    // attributed dimension that was unindexed.
    index("analytics_events_user_idx").on(table.userId),
  ]
);

// ─── Newsletter Subscribers ──────────────────────────────────────────────────

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  categoryId: uuid("category_id").references(() => categories.id),
  isActive: boolean("is_active").notNull().default(true),
  subscribedAt: timestamp("subscribed_at").notNull().defaultNow(),
});

// ─── Coupons ──────────────────────────────────────────────────────────────────

// NOTE: unused. No service, route, or component references `coupons`. There is
// no redemption path, and nothing increments `used_count`. Kept because a
// discount-code feature is clearly intended; treat the shape as a sketch rather
// than a contract until something implements it.

export const coupons = pgTable("coupons", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  code: varchar("code", { length: 50 }).notNull().unique(),
  type: couponTypeEnum("type").notNull(),
  value: decimal("value", { precision: 10, scale: 2 }).notNull(),
  minOrderAmount: decimal("min_order_amount", { precision: 10, scale: 2 }),
  usageLimit: integer("usage_limit"),
  usedCount: integer("used_count").notNull().default(0),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").notNull().default(true),
});

// ─── Custom Measurements (Phase 2 — Inactive) ───────────────────────────────

// NOTE: unused. Scaffolding for made-to-measure garments, alongside
// `product_sizes.size_type = 'custom'` and `product_sizes.measurements`. No UI
// or service writes it. It is the only domain table hanging off an order line
// (`order_item_id`), which is the part worth preserving if this is built.

export const customMeasurements = pgTable("custom_measurements", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id),
  orderItemId: uuid("order_item_id").references(() => orderItems.id),
  measurements: jsonb("measurements")
    .$type<Record<string, number>>()
    .notNull(),
  status: measurementStatusEnum("status").notNull().default("submitted"),
  reviewerNotes: text("reviewer_notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Doctor Discount Tiers ───────────────────────────────────────────────────

export const doctorDiscountTiers = pgTable("doctor_discount_tiers", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  tiers: jsonb("tiers")
    .$type<
      {
        minQuantity: number;
        maxQuantity: number | null;
        discountPercent: number;
      }[]
    >()
    .notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Doctor Profiles ─────────────────────────────────────────────────────────

export const doctorProfiles = pgTable(
  "doctor_profiles",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: uuid("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    // Stored normalised (trimmed, uppercased) by doctorService.submitApplication
    // so the unique index below cannot be sidestepped with different casing.
    medicalLicenseNumber: varchar("medical_license_number", {
      length: 100,
    }).notNull(),
    specialization: text("specialization").notNull(),
    hospitalOrClinic: text("hospital_or_clinic"),
    yearsOfExperience: integer("years_of_experience"),
    medicalIdUrl: text("medical_id_url").notNull(),
    licenseDocumentUrl: text("license_document_url"),
    additionalDocumentUrl: text("additional_document_url"),
    verificationStatus: doctorVerificationStatusEnum("verification_status")
      .notNull()
      .default("pending"),
    verificationNotes: text("verification_notes"),
    reviewedBy: uuid("reviewed_by").references(() => users.id),
    reviewedAt: timestamp("reviewed_at"),
    discountTierId: uuid("discount_tier_id").references(() => doctorDiscountTiers.id),
    monthlyQuota: integer("monthly_quota").default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
    .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // One licence number, one doctor account. Without this, unlimited accounts
    // could queue for wholesale pricing against the same credential.
    uniqueIndex("doctor_profiles_license_idx").on(table.medicalLicenseNumber),
  ]
);

// ─── Doctor Monthly Usage ────────────────────────────────────────────────────

export const doctorMonthlyUsage = pgTable(
  "doctor_monthly_usage",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    doctorProfileId: uuid("doctor_profile_id")
      .notNull()
      .references(() => doctorProfiles.id, { onDelete: "cascade" }),
    month: integer("month").notNull(),
    year: integer("year").notNull(),
    piecesOrdered: integer("pieces_ordered").notNull().default(0),
    discountTotal: decimal("discount_total", { precision: 10, scale: 2 }).default("0"),
  },
  (table) => [
    uniqueIndex("doctor_usage_month_idx").on(
      table.doctorProfileId,
      table.month,
      table.year
    ),
  ]
);

// ─── Relations ────────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many, one }) => ({
  addresses: many(addresses),
  orders: many(orders),
  reviews: many(productReviews),
  wishlists: many(wishlists),
  carts: many(carts),
  doctorProfile: one(doctorProfiles),
}));

export const doctorProfilesRelations = relations(doctorProfiles, ({ one }) => ({
  user: one(users, {
    fields: [doctorProfiles.userId],
    references: [users.id],
  }),
  discountTier: one(doctorDiscountTiers, {
    fields: [doctorProfiles.discountTierId],
    references: [doctorDiscountTiers.id],
  }),
  reviewer: one(users, {
    fields: [doctorProfiles.reviewedBy],
    references: [users.id],
    relationName: "reviewer",
  }),
}));

export const doctorMonthlyUsageRelations = relations(doctorMonthlyUsage, ({ one }) => ({
  doctorProfile: one(doctorProfiles, {
    fields: [doctorMonthlyUsage.doctorProfileId],
    references: [doctorProfiles.id],
  }),
}));

export const addressesRelations = relations(addresses, ({ one }) => ({
  user: one(users, {
    fields: [addresses.userId],
    references: [users.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: "parentChild",
  }),
  children: many(categories, { relationName: "parentChild" }),
  products: many(products),
  stories: many(successStories),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  sizes: many(productSizes),
  tags: many(productTags),
  reviews: many(productReviews),
  wishlists: many(wishlists),
}));

export const productSizesRelations = relations(
  productSizes,
  ({ one, many }) => ({
    product: one(products, {
      fields: [productSizes.productId],
      references: [products.id],
    }),
    cartItems: many(cartItems),
    orderItems: many(orderItems),
  })
);

export const productTagsRelations = relations(productTags, ({ one }) => ({
  product: one(products, {
    fields: [productTags.productId],
    references: [products.id],
  }),
}));

export const productReviewsRelations = relations(
  productReviews,
  ({ one }) => ({
    product: one(products, {
      fields: [productReviews.productId],
      references: [products.id],
    }),
    user: one(users, {
      fields: [productReviews.userId],
      references: [users.id],
    }),
  })
);

export const successStoriesRelations = relations(
  successStories,
  ({ one }) => ({
    category: one(categories, {
      fields: [successStories.categoryId],
      references: [categories.id],
    }),
  })
);

export const cartsRelations = relations(carts, ({ one, many }) => ({
  user: one(users, {
    fields: [carts.userId],
    references: [users.id],
  }),
  items: many(cartItems),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  cart: one(carts, {
    fields: [cartItems.cartId],
    references: [carts.id],
  }),
  size: one(productSizes, {
    fields: [cartItems.sizeId],
    references: [productSizes.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  shippingAddress: one(addresses, {
    fields: [orders.shippingAddressId],
    references: [addresses.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  size: one(productSizes, {
    fields: [orderItems.sizeId],
    references: [productSizes.id],
  }),
}));

export const wishlistsRelations = relations(wishlists, ({ one }) => ({
  user: one(users, {
    fields: [wishlists.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [wishlists.productId],
    references: [products.id],
  }),
}));
