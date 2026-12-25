import { db } from "@/lib/db";
import {
  users,
  orders,
  products,
  categories,
  productReviews,
  doctorProfiles,
} from "@/lib/db/schema";
import { and, eq, count, ne, sum, sql, desc, gte } from "drizzle-orm";

/** The account holder's name. Either half can be missing on Google accounts. */
const accountName = sql<string>`coalesce(nullif(concat_ws(' ', ${users.firstName}, ${users.lastName}), ''), ${users.name}, ${users.email})`;

/** Who an order goes to: the name and phone typed at checkout, if stored. */
export const deliveryName = sql<string>`coalesce(${orders.customerName}, ${accountName})`;
export const deliveryPhone = sql<
  string | null
>`coalesce(${orders.customerPhone}, ${users.phone})`;

/** A cancelled order brought in nothing. Leave it out of every sum of money. */
export const notCancelled = ne(orders.status, "cancelled");

export const adminService = {
  /**
   * Get dashboard KPI stats.
   */
  async getDashboardStats() {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      [revenueResult],
      [ordersResult],
      [pendingResult],
      [customersResult],
      [productsResult],
      [categoriesResult],
      [pendingReviewsResult],
      [recentOrdersResult],
      [recentRevenueResult],
      [pendingDoctorsResult],
      [approvedDoctorsResult],
    ] = await Promise.all([
      db
        .select({ total: sum(orders.total) })
        .from(orders)
        // A parcel can be paid for, refused at the door and cancelled.
        .where(and(eq(orders.paymentStatus, "paid"), notCancelled)),
      db
        .select({ count: count() })
        .from(orders),
      db
        .select({ count: count() })
        .from(orders)
        .where(eq(orders.status, "pending")),
      db
        .select({ count: count() })
        .from(users)
        .where(eq(users.role, "customer")),
      db
        .select({ count: count() })
        .from(products)
        .where(eq(products.isActive, true)),
      db
        .select({ count: count() })
        .from(categories)
        .where(eq(categories.status, "active")),
      db
        .select({ count: count() })
        .from(productReviews)
        .where(eq(productReviews.isApproved, false)),
      db
        .select({ count: count() })
        .from(orders)
        .where(gte(orders.createdAt, thirtyDaysAgo)),
      db
        .select({ total: sum(orders.total) })
        .from(orders)
        .where(and(gte(orders.createdAt, thirtyDaysAgo), notCancelled)),
      db
        .select({ count: count() })
        .from(doctorProfiles)
        .where(eq(doctorProfiles.verificationStatus, "pending")),
      db
        .select({ count: count() })
        .from(doctorProfiles)
        .where(eq(doctorProfiles.verificationStatus, "approved")),
    ]);

    return {
      totalRevenue: parseFloat(revenueResult?.total || "0"),
      totalOrders: ordersResult?.count || 0,
      pendingOrders: pendingResult?.count || 0,
      totalCustomers: customersResult?.count || 0,
      activeProducts: productsResult?.count || 0,
      activeCategories: categoriesResult?.count || 0,
      pendingReviews: pendingReviewsResult?.count || 0,
      recentOrders: recentOrdersResult?.count || 0,
      recentRevenue: parseFloat(recentRevenueResult?.total || "0"),
      pendingDoctors: pendingDoctorsResult?.count || 0,
      approvedDoctors: approvedDoctorsResult?.count || 0,
    };
  },

  /**
   * Get recent orders for dashboard.
   */
  async getRecentOrders(limit = 10) {
    return db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        status: orders.status,
        total: orders.total,
        paymentStatus: orders.paymentStatus,
        createdAt: orders.createdAt,
        customerName: deliveryName,
        customerEmail: users.email,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .orderBy(desc(orders.createdAt))
      .limit(limit);
  },

  /**
   * Get all orders with filtering for admin.
   */
  async getAllOrders(status?: string) {
    let query = db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        status: orders.status,
        total: orders.total,
        subtotal: orders.subtotal,
        shippingCost: orders.shippingCost,
        discountTotal: orders.discountTotal,
        paymentMethod: orders.paymentMethod,
        paymentStatus: orders.paymentStatus,
        trackingNumber: orders.trackingNumber,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
        customerName: deliveryName,
        customerEmail: users.email,
        customerPhone: deliveryPhone,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .orderBy(desc(orders.createdAt))
      .$dynamic();

    if (status && status !== "all") {
      query = query.where(eq(orders.status, status as "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled"));
    }

    return query;
  },

  /**
   * Get all customers for admin.
   */
  async getAllCustomers() {
    return db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
        orderCount: sql<number>`(SELECT COUNT(*) FROM orders WHERE orders.user_id = ${users.id})`,
        totalSpent: sql<number>`COALESCE((SELECT SUM(total::numeric) FROM orders WHERE orders.user_id = ${users.id} AND orders.status <> 'cancelled'), 0)`,
      })
      .from(users)
      .where(eq(users.role, "customer"))
      .orderBy(desc(users.createdAt));
  },

  /**
   * Get all reviews for moderation.
   */
  async getAllReviews() {
    return db
      .select({
        id: productReviews.id,
        rating: productReviews.rating,
        comment: productReviews.comment,
        isApproved: productReviews.isApproved,
        createdAt: productReviews.createdAt,
        customerName: accountName,
        productName: products.name,
        productNameAr: products.nameAr,
      })
      .from(productReviews)
      .innerJoin(users, eq(productReviews.userId, users.id))
      .innerJoin(products, eq(productReviews.productId, products.id))
      .orderBy(desc(productReviews.createdAt));
  },

  /**
   * Approve or reject a review.
   */
  async updateReviewStatus(reviewId: string, isApproved: boolean) {
    const [updated] = await db
      .update(productReviews)
      .set({ isApproved })
      .where(eq(productReviews.id, reviewId))
      .returning();

    return updated ?? null;
  },

  /**
   * Get all categories for management.
   */
  async getAllCategories() {
    return db
      .select({
        id: categories.id,
        name: categories.name,
        nameAr: categories.nameAr,
        slug: categories.slug,
        status: categories.status,
        sortOrder: categories.sortOrder,
        imageUrl: categories.imageUrl,
        productCount: sql<number>`(SELECT COUNT(*) FROM products WHERE products.category_id = ${categories.id})`,
        createdAt: categories.createdAt,
      })
      .from(categories)
      .orderBy(categories.sortOrder);
  },

  /**
   * Update category status.
   */
  async updateCategoryStatus(
    categoryId: string,
    status: "active" | "under_development" | "inactive"
  ) {
    const [updated] = await db
      .update(categories)
      .set({ status, updatedAt: new Date() })
      .where(eq(categories.id, categoryId))
      .returning();

    return updated ?? null;
  },
};
