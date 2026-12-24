/**
 * Unit Tests — Zod Validation Schemas
 *
 * Covers test plan IDs: V1–V8 (Section 2.1)
 * Tests all Zod schemas defined in src/lib/validators/index.ts
 */

import { describe, it, expect } from "vitest";
import {
  loginSchema,
  registerSchema,
  createProductSchema,
  addToCartSchema,
  createAddressSchema,
  productListQuerySchema,
  newsletterSubscribeSchema,
  createCategorySchema,
  createOrderSchema,
  doctorApplicationSchema,
  doctorReviewSchema,
  discountTierSchema,
} from "@/lib/validators";

// ─── V1: loginSchema — valid ────────────────────────────────────────────────

describe("loginSchema", () => {
  it("V1: accepts valid email and password", () => {
    const result = loginSchema.safeParse({
      email: "doctor@hospital.com",
      password: "SecureP@ss1",
    });
    expect(result.success).toBe(true);
  });

  it("V2: rejects invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "12345678",
    });
    expect(result.success).toBe(false);
  });

  it("rejects password shorter than 8 characters", () => {
    const result = loginSchema.safeParse({
      email: "user@test.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing fields", () => {
    const result = loginSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

// ─── V3: registerSchema — password mismatch ─────────────────────────────────

describe("registerSchema", () => {
  const validRegister = {
    email: "new@comfab.com",
    password: "MySecure8!",
    confirmPassword: "MySecure8!",
    firstName: "Test",
    lastName: "Customer",
  };

  it("accepts valid registration data", () => {
    const result = registerSchema.safeParse(validRegister);
    expect(result.success).toBe(true);
  });

  it("V3: rejects password mismatch", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      confirmPassword: "DifferentPassword",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path.join("."));
      expect(paths).toContain("confirmPassword");
    }
  });

  it("rejects short first name", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      firstName: "A",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short last name", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      lastName: "B",
    });
    expect(result.success).toBe(false);
  });

  it("rejects weak password (< 8 chars)", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      password: "123",
      confirmPassword: "123",
    });
    expect(result.success).toBe(false);
  });

  it("accepts optional phone", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      phone: "+201012345678",
    });
    expect(result.success).toBe(true);
  });
});

// ─── V4: addToCartSchema — negative quantity ────────────────────────────────

describe("addToCartSchema", () => {
  it("accepts valid sizeId and positive quantity", () => {
    const result = addToCartSchema.safeParse({
      sizeId: "550e8400-e29b-41d4-a716-446655440000",
      quantity: 3,
    });
    expect(result.success).toBe(true);
  });

  it("V4: rejects negative quantity", () => {
    const result = addToCartSchema.safeParse({
      sizeId: "550e8400-e29b-41d4-a716-446655440000",
      quantity: -1,
    });
    expect(result.success).toBe(false);
  });

  it("rejects zero quantity", () => {
    const result = addToCartSchema.safeParse({
      sizeId: "550e8400-e29b-41d4-a716-446655440000",
      quantity: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-uuid sizeId", () => {
    const result = addToCartSchema.safeParse({
      sizeId: "not-a-uuid",
      quantity: 1,
    });
    expect(result.success).toBe(false);
  });

  it("rejects float quantity", () => {
    const result = addToCartSchema.safeParse({
      sizeId: "550e8400-e29b-41d4-a716-446655440000",
      quantity: 2.5,
    });
    expect(result.success).toBe(false);
  });
});

// ─── V5: createProductSchema — missing name ─────────────────────────────────

describe("createProductSchema", () => {
  const validProduct = {
    name: "Burn Suit Full Body",
    nameAr: "بدلة ضاغطة كاملة للحروق",
    slug: "burn-suit-full-body",
    categoryId: "550e8400-e29b-41d4-a716-446655440000",
    basePrice: "2500",
    sku: "CF-BURN-FB-001",
  };

  it("accepts valid product data", () => {
    const result = createProductSchema.safeParse(validProduct);
    expect(result.success).toBe(true);
  });

  it("V5: rejects empty product name", () => {
    const result = createProductSchema.safeParse({
      ...validProduct,
      name: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty Arabic product name", () => {
    const result = createProductSchema.safeParse({
      ...validProduct,
      nameAr: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-uuid categoryId", () => {
    const result = createProductSchema.safeParse({
      ...validProduct,
      categoryId: "bad-id",
    });
    expect(result.success).toBe(false);
  });

  it("accepts numeric basePrice", () => {
    const result = createProductSchema.safeParse({
      ...validProduct,
      basePrice: 2500,
    });
    expect(result.success).toBe(true);
  });

  it("defaults isActive to true", () => {
    const result = createProductSchema.safeParse(validProduct);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isActive).toBe(true);
    }
  });

  it("defaults images to empty array", () => {
    const result = createProductSchema.safeParse(validProduct);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.images).toEqual([]);
    }
  });
});

// ─── V6: createAddressSchema — missing city ─────────────────────────────────

describe("createAddressSchema", () => {
  const validAddress = {
    line1: "12 Tahrir Square",
    city: "Cairo",
  };

  it("accepts valid address", () => {
    const result = createAddressSchema.safeParse(validAddress);
    expect(result.success).toBe(true);
  });

  it("V6: rejects empty city", () => {
    const result = createAddressSchema.safeParse({
      ...validAddress,
      city: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty address line1", () => {
    const result = createAddressSchema.safeParse({
      ...validAddress,
      line1: "",
    });
    expect(result.success).toBe(false);
  });

  it("defaults country to Egypt", () => {
    const result = createAddressSchema.safeParse(validAddress);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.country).toBe("Egypt");
    }
  });

  it("defaults isDefault to false", () => {
    const result = createAddressSchema.safeParse(validAddress);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isDefault).toBe(false);
    }
  });
});

// ─── V7: productListQuerySchema — invalid sort ──────────────────────────────

describe("productListQuerySchema", () => {
  it("accepts valid query params", () => {
    const result = productListQuerySchema.safeParse({
      page: 1,
      limit: 12,
      sortBy: "price_asc",
    });
    expect(result.success).toBe(true);
  });

  it("V7: rejects invalid sortBy value", () => {
    const result = productListQuerySchema.safeParse({
      sortBy: "invalid_sort",
    });
    expect(result.success).toBe(false);
  });

  it("coerces string numbers to integers", () => {
    const result = productListQuerySchema.safeParse({
      page: "3",
      limit: "20",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(3);
      expect(result.data.limit).toBe(20);
    }
  });

  it("defaults to page 1 and limit 20", () => {
    const result = productListQuerySchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.limit).toBe(20);
      expect(result.data.sortBy).toBe("newest");
    }
  });

  // Anyone may send this query, so it has no way to ask for hidden products.
  it("does not pass on a status", () => {
    expect(productListQuerySchema.parse({ status: "all" })).not.toHaveProperty("status");
  });

  it("rejects negative page", () => {
    const result = productListQuerySchema.safeParse({ page: -1 });
    expect(result.success).toBe(false);
  });

  it("rejects limit > 100", () => {
    const result = productListQuerySchema.safeParse({ limit: 200 });
    expect(result.success).toBe(false);
  });
});

// ─── V8: newsletterSubscribeSchema — valid ──────────────────────────────────

describe("newsletterSubscribeSchema", () => {
  it("V8: accepts valid email", () => {
    const result = newsletterSubscribeSchema.safeParse({
      email: "subscriber@test.com",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const result = newsletterSubscribeSchema.safeParse({
      email: "not-valid",
    });
    expect(result.success).toBe(false);
  });

  it("accepts optional categoryId as UUID", () => {
    const result = newsletterSubscribeSchema.safeParse({
      email: "subscriber@test.com",
      categoryId: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(result.success).toBe(true);
  });
});

// ─── Bonus: createCategorySchema ────────────────────────────────────────────

describe("createCategorySchema", () => {
  it("accepts valid category", () => {
    const result = createCategorySchema.safeParse({
      name: "Burns Treatment",
      nameAr: "علاج الحروق",
      slug: "burns-treatment",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = createCategorySchema.safeParse({
      name: "",
      nameAr: "علاج الحروق",
      slug: "burns-treatment",
    });
    expect(result.success).toBe(false);
  });

  it("defaults status to active", () => {
    const result = createCategorySchema.safeParse({
      name: "Test",
      nameAr: "اختبار",
      slug: "test",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe("active");
    }
  });
});

// ─── Bonus: createOrderSchema ───────────────────────────────────────────────

describe("createOrderSchema", () => {
  const validCustomer = { name: "Test Customer", phone: "+20 100 000 0000" };
  const savedAddressId = "550e8400-e29b-41d4-a716-446655440000";

  it("accepts a saved address with contact details", () => {
    const result = createOrderSchema.safeParse({
      customerInfo: validCustomer,
      shippingAddressId: savedAddressId,
      paymentMethod: "cash_on_delivery",
    });
    expect(result.success).toBe(true);
  });

  it("accepts a new address instead of a saved one", () => {
    const result = createOrderSchema.safeParse({
      customerInfo: validCustomer,
      shippingAddress: { line1: "12 Nile St", city: "Cairo" },
    });
    expect(result.success).toBe(true);
    if (result.success) {
      // Defaults fill in where the form does not ask.
      expect(result.data.paymentMethod).toBe("cash_on_delivery");
      expect(result.data.shippingAddress?.country).toBe("Egypt");
    }
  });

  it("rejects an order with no address at all", () => {
    const result = createOrderSchema.safeParse({
      customerInfo: validCustomer,
      paymentMethod: "cash_on_delivery",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an order carrying both address forms", () => {
    const result = createOrderSchema.safeParse({
      customerInfo: validCustomer,
      shippingAddressId: savedAddressId,
      shippingAddress: { line1: "12 Nile St", city: "Cairo" },
    });
    expect(result.success).toBe(false);
  });

  it("rejects a non-uuid saved address id", () => {
    const result = createOrderSchema.safeParse({
      customerInfo: validCustomer,
      shippingAddressId: "not-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("requires a contact name and phone", () => {
    expect(
      createOrderSchema.safeParse({
        shippingAddressId: savedAddressId,
      }).success
    ).toBe(false);

    expect(
      createOrderSchema.safeParse({
        customerInfo: { name: "A", phone: "+201001234567" },
        shippingAddressId: savedAddressId,
      }).success
    ).toBe(false);

    expect(
      createOrderSchema.safeParse({
        customerInfo: { name: "Test Customer", phone: "not a phone" },
        shippingAddressId: savedAddressId,
      }).success
    ).toBe(false);
  });

  it("rejects payment methods that are not implemented", () => {
    for (const paymentMethod of ["", "cod", "credit_card", "mobile_wallet"]) {
      const result = createOrderSchema.safeParse({
        customerInfo: validCustomer,
        shippingAddressId: savedAddressId,
        paymentMethod,
      });
      expect(result.success).toBe(false);
    }
  });
});

// ─── Bonus: doctorApplicationSchema ─────────────────────────────────────────

describe("doctorApplicationSchema", () => {
  const validApp = {
    medicalLicenseNumber: "LIC-123456",
    specialization: "Dermatology",
    medicalIdUrl: "https://res.cloudinary.com/demo/image/upload/medical-id.jpg",
  };

  it("accepts valid doctor application", () => {
    const result = doctorApplicationSchema.safeParse(validApp);
    expect(result.success).toBe(true);
  });

  it("rejects short license number", () => {
    const result = doctorApplicationSchema.safeParse({
      ...validApp,
      medicalLicenseNumber: "AB",
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-url medicalIdUrl", () => {
    const result = doctorApplicationSchema.safeParse({
      ...validApp,
      medicalIdUrl: "not-a-url",
    });
    expect(result.success).toBe(false);
  });
});

// ─── Bonus: discountTierSchema ──────────────────────────────────────────────

describe("discountTierSchema", () => {
  it("accepts valid discount tier with brackets", () => {
    const result = discountTierSchema.safeParse({
      name: "Standard Wholesale",
      tiers: [
        { minQuantity: 10, maxQuantity: 49, discountPercent: 10 },
        { minQuantity: 50, maxQuantity: null, discountPercent: 20 },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty tier name", () => {
    const result = discountTierSchema.safeParse({
      name: "",
      tiers: [{ minQuantity: 1, maxQuantity: null, discountPercent: 5 }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty tiers array", () => {
    const result = discountTierSchema.safeParse({
      name: "Empty Tier",
      tiers: [],
    });
    expect(result.success).toBe(false);
  });

  it("rejects discount > 100%", () => {
    const result = discountTierSchema.safeParse({
      name: "Bad Tier",
      tiers: [{ minQuantity: 1, maxQuantity: null, discountPercent: 150 }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative discount", () => {
    const result = discountTierSchema.safeParse({
      name: "Negative Tier",
      tiers: [{ minQuantity: 1, maxQuantity: null, discountPercent: -5 }],
    });
    expect(result.success).toBe(false);
  });
});

// ─── discountTierSchema: bracket geometry (M6) ──────────────────────────────

describe("discountTierSchema bracket rules", () => {
  const tier = (tiers: unknown[]) => ({ name: "Wholesale", tiers });

  it("rejects overlapping brackets", () => {
    const result = discountTierSchema.safeParse(
      tier([
        { minQuantity: 10, maxQuantity: 60, discountPercent: 10 },
        { minQuantity: 50, maxQuantity: null, discountPercent: 20 },
      ])
    );
    expect(result.success).toBe(false);
  });

  it("rejects duplicate brackets", () => {
    const result = discountTierSchema.safeParse(
      tier([
        { minQuantity: 10, maxQuantity: 49, discountPercent: 10 },
        { minQuantity: 10, maxQuantity: 49, discountPercent: 25 },
      ])
    );
    expect(result.success).toBe(false);
  });

  it("rejects more than one open-ended bracket", () => {
    const result = discountTierSchema.safeParse(
      tier([
        { minQuantity: 10, maxQuantity: null, discountPercent: 10 },
        { minQuantity: 50, maxQuantity: null, discountPercent: 20 },
      ])
    );
    expect(result.success).toBe(false);
  });

  it("rejects a bracket whose max is below its min", () => {
    const result = discountTierSchema.safeParse(
      tier([{ minQuantity: 50, maxQuantity: 10, discountPercent: 10 }])
    );
    expect(result.success).toBe(false);
  });

  it("accepts adjacent non-overlapping brackets in any order", () => {
    const result = discountTierSchema.safeParse(
      tier([
        { minQuantity: 50, maxQuantity: null, discountPercent: 20 },
        { minQuantity: 10, maxQuantity: 49, discountPercent: 10 },
      ])
    );
    expect(result.success).toBe(true);
  });
});

// ─── Email normalisation (M7) ───────────────────────────────────────────────

describe("email normalisation", () => {
  it("lowercases and trims on login", () => {
    const result = loginSchema.safeParse({
      email: "  Test.Customer@Example.COM ",
      password: "SecureP@ss1",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("test.customer@example.com");
    }
  });

  it("lowercases and trims on registration", () => {
    const result = registerSchema.safeParse({
      email: "New.User@Example.COM",
      password: "SecureP@ss1",
      confirmPassword: "SecureP@ss1",
      firstName: "Test",
      lastName: "Customer",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("new.user@example.com");
    }
  });

  it("lowercases on newsletter subscribe", () => {
    const result = newsletterSubscribeSchema.safeParse({
      email: "Subscriber@Example.COM",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("subscriber@example.com");
    }
  });

  it("still rejects a malformed address", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "SecureP@ss1" }).success).toBe(false);
  });
});
