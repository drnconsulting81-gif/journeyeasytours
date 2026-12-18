import type { NextRequest } from "next/server";
import { getLiveRoadRoute } from "@/lib/live-providers";
import { searchCabs } from "@/lib/travel-catalog";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const tripMode =
    (sp.get("mode") as "hire" | "airport" | "outstation") || "hire";
  const from = sp.get("from") || "Hyderabad Airport (HYD)";
  const to = sp.get("to") || "Banjara Hills, Hyderabad";
  const rentalDays = Math.max(1, Number(sp.get("days") || "2") || 2);

  const liveRoute =
    tripMode === "hire" ? null : await getLiveRoadRoute(from, to);

  const cabs = searchCabs({
    tripMode,
    from,
    to,
    liveDistanceKm: liveRoute?.distanceKm,
    rentalDays,
  });

  return Response.json({
    tripMode,
    from,
    to,
    cabs,
    liveRoute,
    dataSource: liveRoute ? "OpenStreetMap + OSRM Live" : "Fixed Tariff Engine",
  });
}
