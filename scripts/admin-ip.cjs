// /admin IP 白名单管理(12/28) — 换地方办公/换 IP 时一条命令自助加白
// 用法:
//   node scripts/admin-ip.cjs list                  # 查看当前白名单(本地 .env.local)
//   node scripts/admin-ip.cjs add <IP或CIDR>        # 追加(本地 + 同步 Render,立即生效)
//   node scripts/admin-ip.cjs del <IP或CIDR>        # 移除(本地 + 同步 Render)
// 示例: node scripts/admin-ip.cjs add 122.235.207.173
//       node scripts/admin-ip.cjs add 240e:390:f2f:6a60::/64
// 查当前出口 IP: 浏览器打开 https://ip.sb 或 https://myip.ipip.net
const fs = require("fs");
const ENV_PATH = "D:/chinese culture/project2/.env.local";
const KEY = "ADMIN_IP_WHITELIST";

function readEnv() {
  return fs.readFileSync(ENV_PATH, "utf8");
}
function parseList(env) {
  const m = env.match(new RegExp("^" + KEY + "=(.*)$", "m"));
  return m ? m[1].split(",").map(s => s.trim()).filter(Boolean) : [];
}
function writeEnv(env, list) {
  const value = KEY + "=" + list.join(",");
  const re = new RegExp("^" + KEY + "=.*$", "m");
  const next = re.test(env) ? env.replace(re, value) : env.trimEnd() + "\n" + value + "\n";
  fs.writeFileSync(ENV_PATH, next, "utf8");
}
async function syncRender(value) {
  const claude = fs.readFileSync("D:/chinese culture/project2/CLAUDE.md", "utf8");
  const token = claude.match(/Render API:\s*(rnd_[A-Za-z0-9]+)/)?.[1];
  const service = claude.match(/Service:\s*(srv-[A-Za-z0-9]+)/)?.[1];
  if (!token || !service) { console.error("Render 凭证缺失,已只改本地;请手动同步"); return; }
  const res = await fetch(`https://api.render.com/v1/services/${service}/env-vars/${KEY}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ value }),
  });
  console.log("Render PUT:", res.status);
  // 实测(12/29): Render 改环境变量不会自动重新部署,必须手动触发(中间件在构建时烘焙白名单)
  const dep = await fetch(`https://api.render.com/v1/services/${service}/deploys`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  const dj = await dep.json();
  console.log("触发部署:", dep.status, dj?.id || dj?.deploy?.id || "", "(约 2-3 分钟生效,生效前 /admin 仍会是 404)");
}

(async () => {
  const [cmd, target] = process.argv.slice(2);
  const env = readEnv();
  let list = parseList(env);
  if (cmd === "list") {
    console.log("当前白名单:");
    list.forEach((x, i) => console.log(`  ${i + 1}. ${x}`));
    return;
  }
  if (!target) { console.error("用法: node scripts/admin-ip.cjs add|del <IP或CIDR>"); process.exit(1); }
  if (cmd === "add") {
    if (list.includes(target)) { console.log("已在白名单中:", target); return; }
    list.push(target);
  } else if (cmd === "del") {
    const before = list.length;
    list = list.filter(x => x !== target);
    if (list.length === before) { console.log("白名单中没有:", target); return; }
  } else {
    console.error("未知命令:", cmd);
    process.exit(1);
  }
  writeEnv(env, list);
  await syncRender(list.join(","));
  console.log("当前白名单:", list.join(","));
})().catch(e => { console.error(e); process.exit(1); });
