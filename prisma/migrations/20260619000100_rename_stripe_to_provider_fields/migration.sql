-- Rename stripe-prefixed columns to provider-neutral names.
-- PostgreSQL ALTER TABLE RENAME COLUMN automatically renames indexes and constraints.

-- users.stripeCustomerId → paymentCustomerId
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'stripeCustomerId'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'paymentCustomerId'
  ) THEN
    ALTER TABLE "users" RENAME COLUMN "stripeCustomerId" TO "paymentCustomerId";
  END IF;
END $$;

-- user_subscriptions.stripeSubscriptionId → providerSubscriptionId
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_subscriptions' AND column_name = 'stripeSubscriptionId'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_subscriptions' AND column_name = 'providerSubscriptionId'
  ) THEN
    ALTER TABLE "user_subscriptions" RENAME COLUMN "stripeSubscriptionId" TO "providerSubscriptionId";
  END IF;
END $$;

-- user_subscriptions.stripePriceId → providerPriceId
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_subscriptions' AND column_name = 'stripePriceId'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_subscriptions' AND column_name = 'providerPriceId'
  ) THEN
    ALTER TABLE "user_subscriptions" RENAME COLUMN "stripePriceId" TO "providerPriceId";
  END IF;
END $$;

-- Keep legacy Stripe config columns if present to avoid destructive production data loss.
