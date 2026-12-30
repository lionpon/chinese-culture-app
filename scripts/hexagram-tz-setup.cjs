// 每日一卦按时区发送的数据库迁移(12/30): Subscriber 加 timezone; DailyEmailLog 改 (date, timezone) 唯一去重
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const steps = [
    `ALTER TABLE "Subscriber" ADD COLUMN IF NOT EXISTS "timezone" TEXT NOT NULL DEFAULT '+08:00'`,
    `ALTER TABLE "DailyEmailLog" ADD COLUMN IF NOT EXISTS "timezone" TEXT NOT NULL DEFAULT '+08:00'`,
    `ALTER TABLE "DailyEmailLog" ADD COLUMN IF NOT EXISTS "id" TEXT`,
    `UPDATE "DailyEmailLog" SET "id" = "date" WHERE "id" IS NULL OR "id" = ''`,
    `ALTER TABLE "DailyEmailLog" DROP CONSTRAINT IF EXISTS "DailyEmailLog_pkey"`,
    `ALTER TABLE "DailyEmailLog" ADD PRIMARY KEY ("id")`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "DailyEmailLog_date_timezone_key" ON "DailyEmailLog"("date","timezone")`,
  ];
  for (const sql of steps) {
    try { await p.$executeRawUnsafe(sql); console.log("OK", sql.slice(0, 70)); }
    catch (e) { console.log("SKIP/ERR:", sql.slice(0, 70), "→", e.message.slice(0, 100)); }
  }
  await p.$disconnect();
  console.log("migration done");
})().catch(e => { console.error(e); process.exit(1); });
