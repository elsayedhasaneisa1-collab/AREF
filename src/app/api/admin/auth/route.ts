import { hasAdmin, isAdmin, verifyAdminLogin, startAdminSession, endAdminSession, cleanEmail, errorResponse, ApiError, rateLimit, readBody, checkOrigin, privateJson } from "@/lib/server";
export const dynamic = "force-dynamic";
export async function GET() { try { return privateJson({ configured: await hasAdmin(), authenticated: await isAdmin() }); } catch (error) { return errorResponse(error); } }
export async function POST(request: Request) {
  try {
    const body = await readBody(request,2048);
    if (body.action && body.action !== "login") throw new ApiError("التسجيل العام للإدارة غير متاح.",403);
    await rateLimit(request,"admin-login",8,600);
    const email = cleanEmail(body.email);
    await rateLimit(request,"admin-account",20,600,email);
    if (typeof body.password !== "string" || body.password.length>256 || body.password.length<6 || !await verifyAdminLogin(email,body.password)) throw new ApiError("البريد أو كلمة المرور غير صحيحة.",401);
    await startAdminSession(email); return privateJson({ ok: true });
  } catch (error) { return errorResponse(error); }
}
export async function DELETE(request: Request) { try { checkOrigin(request); await endAdminSession(); return privateJson({ ok: true }); } catch (error) { return errorResponse(error); } }
