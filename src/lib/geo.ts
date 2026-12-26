// IP 地理解析(chat/track 共用) — ipapi.co 主 + ip-api.com 备
export async function lookupGeo(ip: string): Promise<{ country: string; city: string; region: string }> {
  try {
    const res = await fetch(`https://ipapi.co/${ip}/json/`, {
      signal: AbortSignal.timeout(3000),
      headers: { "User-Agent": "ChineseCultureStudio/1.0" },
    });
    if (res.ok) {
      const data = await res.json();
      if (data.country_code && !data.error) {
        return { country: data.country_code || "Unknown", city: data.city || "", region: data.region || "" };
      }
    }
  } catch { /* fall through */ }
  try {
    const res = await fetch(`http://ip-api.com/json/${ip}?fields=countryCode,city,regionName`, {
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.countryCode) return { country: data.countryCode, city: data.city || "", region: data.regionName || "" };
    }
  } catch { /* fall through */ }
  return { country: "Unknown", city: "", region: "" };
}

// referrer 只留域名(隐私: 不收搜索词/完整URL)
export function referrerDomain(ref: string): string {
  try {
    const u = new URL(ref);
    return u.hostname;
  } catch {
    return "";
  }
}
