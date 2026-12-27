import type { MetadataRoute } from "next";
import { BASE_URL } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "ClaudeBot", allow: "/", disallow: ["/admin", "/api/"] },
      { userAgent: "GPTBot", allow: "/", disallow: ["/admin", "/api/"] },
      { userAgent: "PerplexityBot", allow: "/", disallow: ["/admin", "/api/"] },
      { userAgent: "Google-Extended", allow: "/", disallow: ["/admin", "/api/"] },
      { userAgent: "CCBot", allow: "/", disallow: ["/admin", "/api/"] },
      { userAgent: "cohere-ai", allow: "/", disallow: ["/admin", "/api/"] },
      { userAgent: "Applebot-Extended", allow: "/", disallow: ["/admin", "/api/"] },
      { userAgent: "Bytespider", disallow: "/" },
      { userAgent: "PetalBot", disallow: "/" },
      { userAgent: "AhrefsBot", disallow: "/" },
      { userAgent: "SemrushBot", disallow: "/" },
      { userAgent: "MJ12bot", disallow: "/" },
      { userAgent: "DotBot", disallow: "/" },
      { userAgent: "DataForSeoBot", disallow: "/" },
      { userAgent: "SeekportBot", disallow: "/" },
      { userAgent: "serpstatbot", disallow: "/" },
      { userAgent: "BLEXBot", disallow: "/" },
      { userAgent: "MegaIndex", disallow: "/" },
      { userAgent: "ZoominfoBot", disallow: "/" },
      { userAgent: "Screaming Frog", disallow: "/" },
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
