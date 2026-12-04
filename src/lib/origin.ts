function validOrigin(value: string | undefined) { if (!value) return null; try { const url = new URL(value); return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? url.origin : null; } catch { return null; } }
export function siteOrigin(headers?: Pick<Headers,"get">) {
  const configured = validOrigin(process.env.SITE_URL); if (configured) return configured;
  const host = (headers?.get("x-forwarded-host") || headers?.get("host"))?.split(",")[0]?.trim();
  if (host && /^[a-z0-9.\-]+(?::\d{1,5})?$/i.test(host)) {
    const protocol = headers?.get("x-forwarded-proto")?.split(",")[0]?.trim() || (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host) ? "http" : "https");
    const origin = validOrigin(`${protocol}://${host}`); if (origin) return origin;
  }
  return "http://localhost:3000";
}
