import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

// Zod compiles its schemas with `new Function` when the browser lets it, and
// tries as soon as the first one is made. The security policy forbids that, so
// every page with a form reported a violation. This has to come before the
// schemas. The browser gets all of its schemas from this file.
z.config({ jitless: true });

/**
 * Email, normalised.
 *
 * Addresses are stored and compared as typed elsewhere, which let `A@x.com`
 * and `a@x.com` become two accounts against a column whose unique index
 * cannot see they are the same. Normalising in the schema means every path
 * that validates an email — register, login, newsletter — agrees.
 *
 * Normalisation runs BEFORE validation, via .pipe(): a padded address such as
 * "  A@x.com " is trimmed and then checked, rather than failing the format
 * check on whitespace it was about to remove.
 *
 * Only case and surrounding whitespace are touched. Local parts are
 * technically case-sensitive per RFC 5321, but no mail provider in practice
 * treats them so, and the alternative here is duplicate accounts.
 */
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Invalid email address"));

// ─── Auth Validators ─────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    firstName: z.string().min(2, "First name is required"),
    lastName: z.string().min(2, "Last name is required"),
    phone: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

// ─── Product Validators ──────────────────────────────────────────────────────

/**
 * Where a picture is: a full address, or a path on this site such as
 * "/catalogue/burn-vest.webp". Not "//host/x", which is another site.
 */
export const imageSchema = z.union([
  z.url({ protocol: /^https?$/ }),
  z.string().regex(/^\/(?![/\\])/, "Expected an image address"),
]);

/**
 * The fields alone, without defaults. Defaults belong to creating only: in Zod 4
 * `.partial()` keeps them, so an update made from the create schema also resets
 * every field it was not sent. Success stories and discount tiers do the same.
 */
const productFields = z.object({
  name: z.string().min(1, "Product name is required"),
  nameAr: z.string().min(1, "Arabic product name is required"),
  slug: z.string().min(1),
  categoryId: z.uuid(),
  description: z.string().optional(),
  descriptionAr: z.string().optional(),
  shortDescription: z.string().optional(),
  shortDescriptionAr: z.string().optional(),
  basePrice: z.string().or(z.number()),
  sku: z.string().min(1),
  images: z.array(imageSchema),
  isActive: z.boolean(),
  sizingCustomizable: z.boolean(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const createProductSchema = productFields.extend({
  images: productFields.shape.images.default([]),
  isActive: productFields.shape.isActive.default(true),
  sizingCustomizable: productFields.shape.sizingCustomizable.default(false),
});

export const updateProductSchema = productFields.partial();

/** Units to add to a size, or to take away. The limit is there to catch typos. */
export const stockChangeSchema = z.object({
  change: z
    .number()
    .int()
    .min(-10_000)
    .max(10_000)
    .refine((change) => change !== 0, "Nothing to change"),
});

// ─── Category Validators ─────────────────────────────────────────────────────

export const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
  nameAr: z.string().min(1, "Arabic category name is required"),
  slug: z.string().min(1),
  parentId: z.uuid().nullable().optional(),
  description: z.string().optional(),
  descriptionAr: z.string().optional(),
  imageUrl: z.url().optional(),
  sortOrder: z.number().int().default(0),
  status: z.enum(["active", "under_development", "inactive"]).default("active"),
  comingSoonMessage: z.string().optional(),
  comingSoonMessageAr: z.string().optional(),
});

// ─── Cart Validators ─────────────────────────────────────────────────────────

export const addToCartSchema = z.object({
  sizeId: z.uuid("Valid size is required"),
  quantity: z.number().int().positive("Quantity must be positive"),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive("Quantity must be positive"),
});

// ─── Product Review Validators ───────────────────────────────────────────────

export const createReviewSchema = z.object({
  // Integer explicitly: the column is an integer, and the route's old
  // `!rating || rating < 1 || rating > 5` check passed non-numeric values
  // straight through to Postgres.
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional(),
});

// ─── Success Story Validators ────────────────────────────────────────────────

const successStoryFields = z.object({
  title: z.string().min(1, "Title is required"),
  titleAr: z.string().min(1, "Arabic title is required"),
  excerpt: z.string().optional(),
  excerptAr: z.string().optional(),
  fullStory: z.string().optional(),
  fullStoryAr: z.string().optional(),
  beforeImages: z.array(z.url()),
  afterImages: z.array(z.url()),
  patientName: z.string().optional(),
  isAnonymous: z.boolean(),
  patientQuote: z.string().optional(),
  patientQuoteAr: z.string().optional(),
  categoryId: z.uuid().optional(),
  productSlugs: z.array(z.string()),
  consentGiven: z.boolean(),
  treatmentDate: z.iso.datetime().optional(),
});

export const createSuccessStorySchema = successStoryFields.extend({
  beforeImages: successStoryFields.shape.beforeImages.default([]),
  afterImages: successStoryFields.shape.afterImages.default([]),
  isAnonymous: successStoryFields.shape.isAnonymous.default(true),
  productSlugs: successStoryFields.shape.productSlugs.default([]),
});

// ─── Success Story Admin Payloads ────────────────────────────────────────────

export const storyStatusSchema = z.enum(["draft", "published", "archived"]);

/** Admin create payload: the public story schema plus admin-only fields. */
export const createStoryPayloadSchema = createSuccessStorySchema.extend({
  status: storyStatusSchema.default("draft"),
  sortOrder: z.number().int().default(0),
});

/** Admin update payload: every field optional, and none filled in. */
export const updateStoryPayloadSchema = successStoryFields
  .extend({ status: storyStatusSchema, sortOrder: z.number().int() })
  .partial();

// ─── Newsletter Validator ────────────────────────────────────────────────────

export const newsletterSubscribeSchema = z.object({
  email: emailSchema,
  categoryId: z.uuid().optional(),
});

// ─── Address Validators ──────────────────────────────────────────────────────

export const createAddressSchema = z.object({
  label: z.string().default("home"),
  line1: z.string().min(1, "Address line 1 is required"),
  line2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().optional(),
  zip: z.string().optional(),
  country: z.string().default("Egypt"),
  isDefault: z.boolean().default(false),
});

/**
 * What an owner may change on an address. Anything else is dropped, above all
 * `userId`: the row used to be updated with whatever was sent, which let a
 * customer put an address into someone else's account.
 */
export const updateAddressSchema = z
  .object({
    label: z.string(),
    line1: z.string().min(1, "Address line 1 is required"),
    line2: z.string().nullable(),
    city: z.string().min(1, "City is required"),
    state: z.string().nullable(),
    zip: z.string().nullable(),
    country: z.string(),
    isDefault: z.boolean(),
  })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, "Nothing to change");

// ─── Order Validators ────────────────────────────────────────────────────────

/** Contact details for the delivery. Required: this is a cash-on-delivery shop. */
export const customerInfoSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(120),
  phone: z
    .string()
    .trim()
    .min(7, "A valid phone number is required")
    .max(30)
    .regex(/^[+0-9()\s-]+$/, "A valid phone number is required"),
  email: z.email().optional().or(z.literal("")),
});

/**
 * Only cash on delivery is implemented. The checkout UI renders card and wallet
 * options but disables them, and there is no payment integration behind either,
 * so accepting one here would mark an order paid that nobody had paid for.
 */
export const paymentMethodSchema = z.enum(["cash_on_delivery"]);

/**
 * Order creation payload.
 *
 * The customer either picks a saved address or types a new one. Exactly one of
 * the two must be present, which the refinement below enforces rather than
 * leaving to the handler.
 */
export const createOrderSchema = z
  .object({
    customerInfo: customerInfoSchema,
    shippingAddressId: z.uuid().optional(),
    shippingAddress: createAddressSchema.optional(),
    paymentMethod: paymentMethodSchema.default("cash_on_delivery"),
    // What the checkout page showed, as a decimal string. The server works out
    // the total itself and only uses this to notice that the two differ.
    expectedTotal: z
      .string()
      .regex(/^\d+\.\d{2}$/, "Expected an amount such as 1250.00")
      .optional(),
  })
  .refine(
    (d) => Boolean(d.shippingAddressId) !== Boolean(d.shippingAddress),
    {
      message: "Provide either a saved address id or a new address, not both",
      path: ["shippingAddress"],
    }
  );

// ─── Admin Order Validators ──────────────────────────────────────────────────

export const orderStatusSchema = z.enum(ORDER_STATUSES);

export const paymentStatusSchema = z.enum([
  "pending",
  "paid",
  "failed",
  "refunded",
]);

/**
 * Admin order update. Every field optional, but at least one required.
 *
 * `status` and `paymentStatus` map onto Postgres enum columns: an unchecked
 * value reaches the database and comes back as an opaque 500.
 */
export const adminOrderUpdateSchema = z
  .object({
    status: orderStatusSchema.optional(),
    paymentStatus: paymentStatusSchema.optional(),
    trackingNumber: z.string().max(100).nullable().optional(),
  })
  .refine(
    (d) =>
      d.status !== undefined ||
      d.paymentStatus !== undefined ||
      d.trackingNumber !== undefined,
    { message: "Provide at least one field to update" }
  );

/** Collection-route variant, which carries the order id in the body. */
export const adminOrderUpdateByIdSchema = z.intersection(
  z.object({ orderId: z.uuid() }),
  adminOrderUpdateSchema
);

// ─── Doctor Validators ───────────────────────────────────────────────────────

export const doctorApplicationSchema = z.object({
  medicalLicenseNumber: z.string().min(3, "Medical license number is required"),
  specialization: z.string().min(2, "Specialization is required"),
  hospitalOrClinic: z.string().optional(),
  yearsOfExperience: z.coerce.number().int().min(0).optional(),
  medicalIdUrl: z.url("Valid medical ID image URL is required"),
  licenseDocumentUrl: z.url().optional().or(z.literal("")),
  additionalDocumentUrl: z.url().optional().or(z.literal("")),
});

export const doctorReviewSchema = z.object({
  verificationStatus: z.enum(["approved", "rejected", "under_review"]),
  verificationNotes: z.string().optional(),
  discountTierId: z.uuid().optional().nullable(),
  monthlyQuota: z.coerce.number().int().min(0).optional(),
});

const discountBracketSchema = z
  .object({
    minQuantity: z.coerce.number().int().min(1),
    maxQuantity: z.coerce.number().int().nullable(),
    discountPercent: z.coerce.number().min(0).max(100),
  })
  .refine((b) => b.maxQuantity === null || b.maxQuantity >= b.minQuantity, {
    message: "maxQuantity must be greater than or equal to minQuantity",
    path: ["maxQuantity"],
  });

const discountTierFields = z.object({
  name: z.string().min(1, "Tier name is required"),
  description: z.string().optional(),
  tiers: z
    .array(discountBracketSchema)
    .min(1, "At least one discount bracket is required")
    // Brackets are stored as a jsonb blob, so the database cannot check them.
    // Without these refinements an admin could save overlapping or duplicated
    // ranges and the discount a doctor received would depend on array order.
    .refine(
      (brackets) =>
        brackets.filter((b) => b.maxQuantity === null).length <= 1,
      { message: "Only one open-ended bracket (no maximum) is allowed" }
    )
    .refine(
      (brackets) => {
        const sorted = [...brackets].sort(
          (a, b) => a.minQuantity - b.minQuantity
        );

        for (let i = 0; i < sorted.length - 1; i++) {
          const current = sorted[i];
          const next = sorted[i + 1];

          // An open-ended bracket must be the last one.
          if (current.maxQuantity === null) return false;
          if (current.maxQuantity >= next.minQuantity) return false;
        }

        return true;
      },
      { message: "Discount brackets must not overlap" }
    ),
  isDefault: z.boolean(),
  isActive: z.boolean(),
});

export const discountTierSchema = discountTierFields.extend({
  isDefault: discountTierFields.shape.isDefault.default(false),
  isActive: discountTierFields.shape.isActive.default(true),
});

export const updateDiscountTierSchema = discountTierFields.partial();

// ─── Query Params ────────────────────────────────────────────────────────────

export const productListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  category: z.string().optional(),
  search: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  tags: z.string().optional(), // comma-separated
  /** Size label, e.g. "M". Matches products offering that size. */
  size: z.string().max(20).optional(),
  sortBy: z.enum(["price_asc", "price_desc", "newest", "rating"]).default("newest"),
});

/**
 * Parse raw searchParams for a product listing, falling back to defaults.
 *
 * `/api/products` uses `productListQuerySchema` directly and returns 400 on
 * bad input, which is right for an API. A page is different: a stray
 * `?page=abc` in a shared link should render the catalogue, not an error. So
 * server components use this, which validates and then degrades.
 *
 * Both paths now go through the same schema. Previously the pages cast raw
 * strings — `Number(searchParams.page ?? 1)` yields NaN for a non-numeric
 * value, which flowed into the SQL OFFSET.
 */
export function parseProductListQuery(
  raw: Record<string, string | undefined>
): ProductListQuery {
  const parsed = productListQuerySchema.safeParse(raw);
  return parsed.success ? parsed.data : productListQuerySchema.parse({});
}

// ─── Type Exports ────────────────────────────────────────────────────────────

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CreateSuccessStoryInput = z.infer<typeof createSuccessStorySchema>;
export type NewsletterSubscribeInput = z.infer<typeof newsletterSubscribeSchema>;
export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type ProductListQuery = z.infer<typeof productListQuerySchema>;
export type DoctorApplicationInput = z.infer<typeof doctorApplicationSchema>;
export type DoctorReviewInput = z.infer<typeof doctorReviewSchema>;
export type DiscountTierInput = z.infer<typeof discountTierSchema>;
export type CreateStoryPayload = z.infer<typeof createStoryPayloadSchema>;
export type UpdateStoryPayload = z.infer<typeof updateStoryPayloadSchema>;
export type CustomerInfoInput = z.infer<typeof customerInfoSchema>;
export type AdminOrderUpdateInput = z.infer<typeof adminOrderUpdateSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
