import type { NextRequest } from "next/server";
import { HOLIDAY_PACKAGES } from "@/lib/travel-catalog";

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category") || "All";
  const region = request.nextUrl.searchParams.get("region") || "All";

  const filtered = HOLIDAY_PACKAGES.filter((pkg) => {
    const matchCategory = category === "All" || pkg.category === category;
    const matchRegion = region === "All" || pkg.region === region;
    return matchCategory && matchRegion;
  });

  return Response.json({ packages: filtered });
}
