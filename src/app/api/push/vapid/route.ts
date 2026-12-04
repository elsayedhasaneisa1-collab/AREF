import { pushPublicKey } from "@/lib/push";
export const dynamic = "force-dynamic";
export async function GET() {
  try { return Response.json({ publicKey: await pushPublicKey() }, { headers: { "Cache-Control": "public, max-age=3600" } }); }
  catch { return Response.json({ publicKey: null }, { status: 503 }); }
}
