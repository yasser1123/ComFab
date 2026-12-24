-- Fold duplicate carts sharing the same session_id into one, before the unique
-- index below can be created.
--
-- Duplicates exist because cartService.getOrCreate reads then inserts, so two
-- concurrent first-adds could both miss and both insert. Survivor is the most
-- recently updated cart; the loser's lines are merged into it by quantity
-- rather than discarded, then the empty duplicate is removed.
--
-- The data-modifying CTEs below all observe the same snapshot, so the UPDATE
-- (existing lines) and the INSERT (new lines) partition the work cleanly and
-- cannot both act on the same (cart, size).
WITH ranked AS (
    SELECT id,
           session_id,
           ROW_NUMBER() OVER (
               PARTITION BY session_id
               ORDER BY updated_at DESC, id
           ) AS rn
    FROM carts
    WHERE session_id IS NOT NULL
),
keep AS (
    SELECT session_id, id FROM ranked WHERE rn = 1
),
losers AS (
    SELECT r.id, k.id AS keep_id
    FROM ranked r
    JOIN keep k ON k.session_id = r.session_id
    WHERE r.rn > 1
),
moved AS (
    SELECT l.keep_id, ci.size_id, SUM(ci.quantity) AS qty
    FROM cart_items ci
    JOIN losers l ON l.id = ci.cart_id
    GROUP BY l.keep_id, ci.size_id
),
merged AS (
    UPDATE cart_items ci
    SET quantity = ci.quantity + m.qty
    FROM moved m
    -- One line per size, not every line: a cart can hold the same size twice,
    -- and adding to both would count the moved items twice.
    WHERE ci.id = (
        SELECT line.id FROM cart_items line
        WHERE line.cart_id = m.keep_id AND line.size_id = m.size_id
        ORDER BY line.id
        LIMIT 1
    )
    RETURNING ci.id
),
added AS (
    INSERT INTO cart_items (cart_id, size_id, quantity)
    SELECT m.keep_id, m.size_id, m.qty
    FROM moved m
    WHERE NOT EXISTS (
        SELECT 1 FROM cart_items ci
        WHERE ci.cart_id = m.keep_id AND ci.size_id = m.size_id
    )
    RETURNING id
)
DELETE FROM carts c USING losers l WHERE c.id = l.id;
--> statement-breakpoint
-- Fold duplicate carts sharing the same user_id into one, before the unique
-- index below can be created.
--
-- Duplicates exist because cartService.getOrCreate reads then inserts, so two
-- concurrent first-adds could both miss and both insert. Survivor is the most
-- recently updated cart; the loser's lines are merged into it by quantity
-- rather than discarded, then the empty duplicate is removed.
--
-- The data-modifying CTEs below all observe the same snapshot, so the UPDATE
-- (existing lines) and the INSERT (new lines) partition the work cleanly and
-- cannot both act on the same (cart, size).
WITH ranked AS (
    SELECT id,
           user_id,
           ROW_NUMBER() OVER (
               PARTITION BY user_id
               ORDER BY updated_at DESC, id
           ) AS rn
    FROM carts
    WHERE user_id IS NOT NULL
),
keep AS (
    SELECT user_id, id FROM ranked WHERE rn = 1
),
losers AS (
    SELECT r.id, k.id AS keep_id
    FROM ranked r
    JOIN keep k ON k.user_id = r.user_id
    WHERE r.rn > 1
),
moved AS (
    SELECT l.keep_id, ci.size_id, SUM(ci.quantity) AS qty
    FROM cart_items ci
    JOIN losers l ON l.id = ci.cart_id
    GROUP BY l.keep_id, ci.size_id
),
merged AS (
    UPDATE cart_items ci
    SET quantity = ci.quantity + m.qty
    FROM moved m
    -- One line per size, not every line: a cart can hold the same size twice,
    -- and adding to both would count the moved items twice.
    WHERE ci.id = (
        SELECT line.id FROM cart_items line
        WHERE line.cart_id = m.keep_id AND line.size_id = m.size_id
        ORDER BY line.id
        LIMIT 1
    )
    RETURNING ci.id
),
added AS (
    INSERT INTO cart_items (cart_id, size_id, quantity)
    SELECT m.keep_id, m.size_id, m.qty
    FROM moved m
    WHERE NOT EXISTS (
        SELECT 1 FROM cart_items ci
        WHERE ci.cart_id = m.keep_id AND ci.size_id = m.size_id
    )
    RETURNING id
)
DELETE FROM carts c USING losers l WHERE c.id = l.id;
--> statement-breakpoint
DROP INDEX "carts_session_idx";--> statement-breakpoint
DROP INDEX "carts_user_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "carts_session_unique_idx" ON "carts" USING btree ("session_id") WHERE "carts"."session_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "carts_user_unique_idx" ON "carts" USING btree ("user_id") WHERE "carts"."user_id" is not null;