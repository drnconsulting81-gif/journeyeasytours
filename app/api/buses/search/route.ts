import type { NextRequest } from "next/server";
import { getLiveRoadRoute } from "@/lib/live-providers";
import { searchBuses } from "@/lib/travel-catalog";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const from = sp.get("from") || "New Delhi";
  const to = sp.get("to") || "Jaipur";

  const liveRoute = await getLiveRoadRoute(from, to);
  const buses = searchBuses(from, to, liveRoute);

  return Response.json({
    from,
    to,
    buses,
    liveRoute,
    dataSource: liveRoute ? "OSRM Live Route + Seat Inventory" : "Schedule + Seat Inventory",
  });
}
