import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import type {
  users,
  addresses,
  categories,
  products,
  productSizes,
  productTags,
  productReviews,
  successStories,
  carts,
  cartItems,
  orders,
  orderItems,
  wishlists,
  educationalVideos,
  analyticsEvents,
  newsletterSubscribers,
  coupons,
  customMeasurements,
  doctorProfiles,
  doctorDiscountTiers,
  doctorMonthlyUsage,
} from "@/lib/db/schema";

// ─── Select Types (Read from DB) ─────────────────────────────────────────────

export type User = InferSelectModel<typeof users>;
export type Address = InferSelectModel<typeof addresses>;
export type Category = InferSelectModel<typeof categories>;
export type Product = InferSelectModel<typeof products>;
export type ProductSize = InferSelectModel<typeof productSizes>;
export type ProductTag = InferSelectModel<typeof productTags>;
export type ProductReview = InferSelectModel<typeof productReviews>;
export type SuccessStory = InferSelectModel<typeof successStories>;
export type Cart = InferSelectModel<typeof carts>;
export type CartItem = InferSelectModel<typeof cartItems>;
export type Order = InferSelectModel<typeof orders>;
export type OrderItem = InferSelectModel<typeof orderItems>;
export type Wishlist = InferSelectModel<typeof wishlists>;
export type EducationalVideo = InferSelectModel<typeof educationalVideos>;
export type AnalyticsEvent = InferSelectModel<typeof analyticsEvents>;
export type NewsletterSubscriber = InferSelectModel<typeof newsletterSubscribers>;
export type Coupon = InferSelectModel<typeof coupons>;
export type CustomMeasurement = InferSelectModel<typeof customMeasurements>;
export type DoctorProfile = InferSelectModel<typeof doctorProfiles>;
export type DoctorDiscountTier = InferSelectModel<typeof doctorDiscountTiers>;
export type DoctorMonthlyUsage = InferSelectModel<typeof doctorMonthlyUsage>;

// ─── Insert Types (Write to DB) ──────────────────────────────────────────────

export type NewUser = InferInsertModel<typeof users>;
export type NewAddress = InferInsertModel<typeof addresses>;
export type NewCategory = InferInsertModel<typeof categories>;
export type NewProduct = InferInsertModel<typeof products>;
export type NewProductSize = InferInsertModel<typeof productSizes>;
export type NewProductTag = InferInsertModel<typeof productTags>;
export type NewProductReview = InferInsertModel<typeof productReviews>;
export type NewSuccessStory = InferInsertModel<typeof successStories>;
export type NewCart = InferInsertModel<typeof carts>;
export type NewCartItem = InferInsertModel<typeof cartItems>;
export type NewOrder = InferInsertModel<typeof orders>;
export type NewOrderItem = InferInsertModel<typeof orderItems>;
export type NewWishlist = InferInsertModel<typeof wishlists>;
export type NewEducationalVideo = InferInsertModel<typeof educationalVideos>;
export type NewAnalyticsEvent = InferInsertModel<typeof analyticsEvents>;
export type NewNewsletterSubscriber = InferInsertModel<typeof newsletterSubscribers>;
export type NewCoupon = InferInsertModel<typeof coupons>;
export type NewCustomMeasurement = InferInsertModel<typeof customMeasurements>;
export type NewDoctorProfile = InferInsertModel<typeof doctorProfiles>;
export type NewDoctorDiscountTier = InferInsertModel<typeof doctorDiscountTiers>;
export type NewDoctorMonthlyUsage = InferInsertModel<typeof doctorMonthlyUsage>;

// ─── Extended Types (with relations) ─────────────────────────────────────────

export type ProductWithRelations = Product & {
  category: Category;
  sizes: ProductSize[];
  tags: ProductTag[];
  reviews: ProductReview[];
};

export type CategoryWithChildren = Category & {
  children: Category[];
  parent: Category | null;
};

export type OrderWithItems = Order & {
  items: OrderItem[];
  shippingAddress: Address | null;
};

export type CartWithItems = Cart & {
  items: (CartItem & {
    size: ProductSize & {
      product: Product;
    };
  })[];
};

export type DoctorProfileWithUser = DoctorProfile & {
  user: User;
  discountTier: DoctorDiscountTier | null;
};

// ─── API Response Types ──────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, string[]>;
}
