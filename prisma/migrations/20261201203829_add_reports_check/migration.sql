-- This is an empty migration.
ALTER TABLE "Reports" ADD CONSTRAINT "Reports_exactly_one_target" CHECK (("reviewId" IS NULL) <> ("commentId" IS NULL));