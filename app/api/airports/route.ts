import type { NextRequest } from "next/server";
import { searchAirports } from "@/lib/airports";
import { fetchLiveAirports } from "@/lib/live-providers";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") || "";
  const local = searchAirports(q);

  if (q.trim().length >= 2) {
    const live = await fetchLiveAirports(q);
    const seen = new Set(local.map((a) => a.code));
    const merged = [...local];
    for (const item of live) {
      if (!seen.has(item.code)) {
        seen.add(item.code);
        merged.push(item);
      }
    }
    return Response.json({ airports: merged.slice(0, 12), source: live.length > 0 ? "Local + Travelpayouts Live" : "Local" });
  }

  return Response.json({ airports: local, source: "Local" });
}
