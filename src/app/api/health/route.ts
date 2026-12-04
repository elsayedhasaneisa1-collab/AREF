import { db, dbMeta } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

let lastHealthyAt = 0;

export async function GET() {
  const now = Date.now();
  // Short 10s health cache avoids hammering Supabase on aggressive uptime probes
  if (now - lastHealthyAt < 10000) {
    return Response.json({ ok: true, provider: dbMeta.host, cached: true }, { headers: { "Cache-Control": "no-store" } });
  }
  try {
    await db.execute(sql`select 1`);
    lastHealthyAt = now;
    return Response.json({ ok: true, provider: dbMeta.host }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
