-- Which orders are holding stock. Orders that exist already were placed before
-- stock was tracked and hold none, so they get false: cancelling one of them must
-- not add units that were never taken.
ALTER TABLE "orders" ADD COLUMN "stock_reserved" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Stock cannot go below zero, whatever code writes it. Fails if a row is already
-- negative. Check first with:
--   SELECT id, sku, stock_quantity FROM product_sizes WHERE stock_quantity < 0;
ALTER TABLE "product_sizes" ADD CONSTRAINT "product_sizes_stock_not_negative" CHECK ("product_sizes"."stock_quantity" >= 0);--> statement-breakpoint
-- Fold several lines of the same size in one cart into a single line, before the
-- unique index below can be created. They exist because adding to a cart used to
-- read first and write after, so two quick taps could both insert. Quantities are
-- added up, nothing is lost. The two CTEs and the DELETE see the same snapshot and
-- never touch the same row.
WITH folded AS (
    SELECT cart_id,
           size_id,
           MIN(id::text)::uuid AS keep_id,
           SUM(quantity)::integer AS quantity
    FROM cart_items
    GROUP BY cart_id, size_id
    HAVING COUNT(*) > 1
),
kept AS (
    UPDATE cart_items ci
    SET quantity = f.quantity
    FROM folded f
    WHERE ci.id = f.keep_id
    RETURNING ci.id
)
DELETE FROM cart_items ci
USING folded f
WHERE ci.cart_id = f.cart_id
  AND ci.size_id = f.size_id
  AND ci.id <> f.keep_id;--> statement-breakpoint
DROP INDEX "cart_items_cart_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "cart_items_cart_size_idx" ON "cart_items" USING btree ("cart_id","size_id");
