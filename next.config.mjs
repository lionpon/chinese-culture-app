import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.paypal.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self'",
      "connect-src 'self' https://www.paypal.com https://api.openrouter.ai",
      "frame-src https://www.paypal.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' https://www.paypal.com",
    ].join("; "),
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // snake-2027(年号错误: 丁巳=2037)下线 → 301 到正确的 goat-2027,保留存量流量与排名信号
  async redirects() {
    return [
      { source: "/snake-2027", destination: "/goat-2027", permanent: true },
      { source: "/snake-2027/:path*", destination: "/goat-2027/:path*", permanent: true },
      { source: "/:locale/snake-2027", destination: "/:locale/goat-2027", permanent: true },
      { source: "/:locale/snake-2027/:path*", destination: "/:locale/goat-2027/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
