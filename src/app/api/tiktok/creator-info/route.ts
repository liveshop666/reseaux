import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getTikTokAccessToken } from "@/lib/tiktok";

export const dynamic = "force-dynamic";

/** Infos du créateur TikTok connecté (pseudo, avatar, confidentialités possibles) pour le brouillon. */
export async function GET() {
  try { await requireUser(); } catch { return NextResponse.json({ error: "Accès refusé" }, { status: 401 }); }
  try {
    const t = await getTikTokAccessToken();
    const res = await fetch("https://open.tiktokapis.com/v2/post/publish/creator_info/query/", {
      method: "POST",
      headers: { Authorization: `Bearer ${t.access_token}`, "Content-Type": "application/json; charset=UTF-8" },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const j = (await res.json().catch(() => ({}))) as { data?: Record<string, unknown>; error?: { code?: string; message?: string } };
    if (!res.ok || (j.error && j.error.code !== "ok")) return NextResponse.json({ error: j.error?.message || j.error?.code || `réponse ${res.status}` });
    return NextResponse.json(j.data ?? {}, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) });
  }
}
