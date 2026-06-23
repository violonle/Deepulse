-- Create admin_credentials table for username+password auth
CREATE TABLE IF NOT EXISTS "admin_credentials" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "username" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" VARCHAR(50) NOT NULL DEFAULT 'admin',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    CONSTRAINT "admin_credentials_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "admin_credentials_username_key" UNIQUE ("username")
);

CREATE INDEX IF NOT EXISTS "admin_credentials_username_idx" ON "admin_credentials" ("username");

-- Add new AI provider types
ALTER TYPE "AIProviderType" ADD VALUE IF NOT EXISTS 'siliconflow';
ALTER TYPE "AIProviderType" ADD VALUE IF NOT EXISTS 'deepseek';
ALTER TYPE "AIProviderType" ADD VALUE IF NOT EXISTS 'alibaba_wanxiang';
