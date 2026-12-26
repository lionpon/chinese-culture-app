// GoatMailLog 表 RLS 加固（幂等可重跑）—— 规矩：建表立即 ENABLE RLS + REVOKE anon/authenticated
// 用法: node scripts/goat-mail-rls.cjs
const fs = require("fs");
const envRaw = fs.readFileSync("D:/chinese culture/project2/.env", "utf8");
let dbUrl = envRaw.match(/^DATABASE_URL=(.+)$/m)[1].trim();
if (!dbUrl.includes("sslmode=")) dbUrl += (dbUrl.includes("?") ? "&" : "?") + "sslmode=prefer&connection_limit=1";
process.env.DATABASE_URL = dbUrl;
const { PrismaClient } = require("D:/chinese culture/project2/node_modules/@prisma/client");
const prisma = new PrismaClient();
(async () => {
  await prisma.$executeRawUnsafe(`ALTER TABLE "GoatMailLog" ENABLE ROW LEVEL SECURITY`);
  await prisma.$executeRawUnsafe(`REVOKE ALL ON TABLE "GoatMailLog" FROM anon, authenticated`);
  const check = await prisma.$queryRawUnsafe(`SELECT relname, relrowsecurity AS rls FROM pg_class WHERE relname='GoatMailLog'`);
  console.log("GoatMailLog RLS:", check);
  process.exit(0);
})().catch(e => { console.error("ERROR:", e.message); process.exit(1); });
