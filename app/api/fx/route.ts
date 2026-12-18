import { fetchLiveFxRates } from "@/lib/live-providers";
import { CURRENCIES } from "@/lib/currency";

export async function GET() {
  const live = await fetchLiveFxRates();
  if (live) {
    return Response.json({ rates: live, source: "Open ER-API Live" });
  }
  const fallback = Object.fromEntries(
    Object.entries(CURRENCIES).map(([k, v]) => [k, v.rateFromINR])
  );
  return Response.json({ rates: fallback, source: "Cached" });
}
