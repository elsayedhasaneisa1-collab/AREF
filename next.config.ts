import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  poweredByHeader:false,
  htmlLimitedBots:/.*/,
  serverExternalPackages:["sharp", "web-push"],
  async headers() { return [
    { source:"/:path*",headers:[
      { key:"X-Content-Type-Options",value:"nosniff" }, { key:"Referrer-Policy",value:"strict-origin-when-cross-origin" },
      { key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=(), payment=()" },
      ...(process.env.NODE_ENV === "production" ? [{ key:"Strict-Transport-Security",value:"max-age=31536000" }] : []),
    ] },
    { source:"/api/:path*",headers:[{ key:"Content-Security-Policy",value:"default-src 'none'; frame-ancestors 'none'; base-uri 'none'" }] },
    { source:"/sw.js",headers:[{ key:"Cache-Control",value:"no-cache" },{ key:"Service-Worker-Allowed",value:"/" }] },
    { source:"/fonts/:path*",headers:[{ key:"Cache-Control",value:"public, max-age=604800" }] },
  ]; },
};
export default nextConfig;
