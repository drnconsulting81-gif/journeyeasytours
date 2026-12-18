import type { NextRequest } from "next/server";
import { fetchLiveOsmHotels } from "@/lib/live-providers";
import { searchHotels } from "@/lib/travel-catalog";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const city = sp.get("city") || "Dubai";
  const guests = Math.max(1, Number(sp.get("guests") || "2") || 2);

  const liveOsmHotels = await fetchLiveOsmHotels(city);
  const hotels = searchHotels(city, guests, liveOsmHotels);

  return Response.json({
    city,
    hotels,
    dataSource: liveOsmHotels.length > 0 ? "OpenStreetMap Photon Live" : "Partner Catalog",
  });
}
