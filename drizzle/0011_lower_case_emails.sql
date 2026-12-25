-- Store every email address the way the shop looks it up: lower case, no spaces
-- around it. Registering and signing in have done so for a while, but older rows are
-- stored as they were typed, and those accounts can no longer sign in.
--
-- Where two rows would end up with the same address, all of them stay as they are:
-- which account is the real one is for a person to decide. List them with:
--   SELECT lower(trim(email)) AS address, array_agg(email) AS stored_as
--   FROM users GROUP BY 1 HAVING count(*) > 1;
-- and the same for newsletter_subscribers, where all but one can simply be deleted.
UPDATE "users" AS u
SET "email" = lower(trim(u."email"))
WHERE u."email" <> lower(trim(u."email"))
  AND NOT EXISTS (
    SELECT 1 FROM "users" AS other
    WHERE other."id" <> u."id"
      AND lower(trim(other."email")) = lower(trim(u."email"))
  );--> statement-breakpoint
UPDATE "newsletter_subscribers" AS n
SET "email" = lower(trim(n."email"))
WHERE n."email" <> lower(trim(n."email"))
  AND NOT EXISTS (
    SELECT 1 FROM "newsletter_subscribers" AS other
    WHERE other."id" <> n."id"
      AND lower(trim(other."email")) = lower(trim(n."email"))
  );
