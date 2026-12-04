import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
export function proxy(request: NextRequest) {
  const nonce = randomBytes(18).toString("base64");
  const privatePage = request.nextUrl.pathname.startsWith("/admin") || request.nextUrl.pathname.endsWith("/results");
  const policy = ["default-src 'self'", `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'", "connect-src 'self'", "worker-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'" ].join("; ");
  const headers = new Headers(request.headers); headers.set("Content-Security-Policy",policy); headers.set("x-nonce",nonce);
  const response = NextResponse.next({request:{headers}}); response.headers.set("Content-Security-Policy",policy);
  if (privatePage) { response.headers.set("Cache-Control","private, no-store"); response.headers.set("X-Robots-Tag","noindex, nofollow"); }
  return response;
}
export const config = { matcher: ["/((?!api/|_next/|media/|fonts/|icons/|.*\\..*).*)"] };
