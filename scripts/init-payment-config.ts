import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Setting up payment config...");

  // 创建 Paddle 支付配置
  await prisma.paymentConfig.upsert({
    where: { provider: "paddle" },
    create: {
      provider: "paddle",
      isActive: true,
      paddleApiKey: "pdl_live_apikey_01kv57n0rehecx1k70c50565xb_W46rfTEcaT142sVByF69ky_A4V",
      paddleClientToken: "live_86265e23a74da1e3df16d323774",
      paddleWebhookSecret: "pdl_ntfset_01kv5995cq206ytk1v3e3a2h3p_1QPhh9+j/vaWoRsPisBqdPAZ7y3N8ZcE",
    },
    update: {
      paddleApiKey: "pdl_live_apikey_01kv57n0rehecx1k70c50565xb_W46rfTEcaT142sVByF69ky_A4V",
      paddleClientToken: "live_86265e23a74da1e3df16d323774",
      paddleWebhookSecret: "pdl_ntfset_01kv5995cq206ytk1v3e3a2h3p_1QPhh9+j/vaWoRsPisBqdPAZ7y3N8ZcE",
    },
  });

  console.log("Payment config created!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());