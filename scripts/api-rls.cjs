// ApiTenant/ApiToken/ApiUsage 三表 RLS 加固(幂等可重跑) — 规矩:建表立即 ENABLE RLS + REVOKE anon/authenticated
const fs = require("fs");
const envRaw = fs.readFileSync("D:/chinese culture/project2/.env", "utf8");
let dbUrl = envRaw.match(/^DATABASE_URL=(.+)$/m)[1].trim();
if (!dbUrl.includes("sslmode=")) dbUrl += (dbUrl.includes("?") ? "&" : "?") + "sslmode=prefer&connection_limit=1";
process.env.DATABASE_URL = dbUrl;
const { PrismaClient } = require("D:/chinese culture/project2/node_modules/@prisma/client");
const prisma = new PrismaClient();
(async () => {
  for (const t of ["ApiTenant", "ApiToken", "ApiUsage"]) {
    await prisma.$executeRawUnsafe(`ALTER TABLE "${t}" ENABLE ROW LEVEL SECURITY`);
    await prisma.$executeRawUnsafe(`REVOKE ALL ON TABLE "${t}" FROM anon, authenticated`);
  }
  const check = await prisma.$queryRawUnsafe(`SELECT relname, relrowsecurity AS rls FROM pg_class WHERE relname LIKE 'Api%'`);
  console.table(check);
  process.exit(0);
})().catch(e => { console.error("ERROR:", e.message); process.exit(1); });
