-- Rename stripe-prefixed columns to provider-neutral names.
-- PostgreSQL ALTER TABLE RENAME COLUMN automatically renames indexes and constraints.

-- users.stripeCustomerId → paymentCustomerId
ALTER TABLE "users" RENAME COLUMN "stripeCustomerId" TO "paymentCustomerId";

-- user_subscriptions.stripeSubscriptionId → providerSubscriptionId
ALTER TABLE "user_subscriptions" RENAME COLUMN "stripeSubscriptionId" TO "providerSubscriptionId";

-- user_subscriptions.stripePriceId → providerPriceId
ALTER TABLE "user_subscriptions" RENAME COLUMN "stripePriceId" TO "providerPriceId";

-- Drop unused Stripe config columns from payment_configs
ALTER TABLE "payment_configs" DROP COLUMN IF EXISTS "stripeSecretKey";
ALTER TABLE "payment_configs" DROP COLUMN IF EXISTS "stripeWebhookSecret";
