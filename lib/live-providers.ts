import type { Airport, CurrencyCode } from "./types";

const UA_HEADER = { "User-Agent": "JourneyEasyTours/1.0 (contact@journeyeasytours.com)" };

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 3500
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: "no-store" });
  } finally {
    clearTimeout(timer);
  }
}

export interface GeoPoint {
  lat: number;
  lon: number;
  displayName: string;
}

export interface LiveFlightQuote {
  providerLabel: string;
  airlineCode: string;
  airlineName: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  durationMins: number;
  stops: number;
  priceINR: number;
}

/** Free zero-key geocoding via OpenStreetMap Nominatim */
export async function geocodePlace(query: string): Promise<GeoPoint | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query
    )}&format=json&limit=1`;
    const res = await fetchWithTimeout(url, { headers: UA_HEADER }, 3500);
    if (!res.ok) return null;
    const data = (await res.json()) as { lat?: string; lon?: string; display_name?: string }[];
    if (!data?.[0]?.lat || !data?.[0]?.lon) return null;
    return {
      lat: Number(data[0].lat),
      lon: Number(data[0].lon),
      displayName: data[0].display_name || query,
    };
  } catch {
    return null;
  }
}

/** Free zero-key road distance & duration via OSRM */
export async function getLiveRoadRoute(
  fromPlace: string,
  toPlace: string
): Promise<{ distanceKm: number; durationMins: number; source: "OSRM Live" } | null> {
  try {
    const [p1, p2] = await Promise.all([
      geocodePlace(fromPlace),
      geocodePlace(toPlace),
    ]);
    if (!p1 || !p2) return null;

    const url = `https://router.project-osrm.org/route/v1/driving/${p1.lon},${p1.lat};${p2.lon},${p2.lat}?overview=false`;
    const res = await fetchWithTimeout(url, {}, 3500);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      routes?: { distance?: number; duration?: number }[];
    };
    const route = json.routes?.[0];
    if (!route?.distance) return null;
    return {
      distanceKm: Math.max(4, Math.round(route.distance / 1000)),
      durationMins: Math.max(12, Math.round((route.duration || 1800) / 60)),
      source: "OSRM Live",
    };
  } catch {
    return null;
  }
}

/** Free zero-key real hotel POIs via Komoot Photon (OpenStreetMap) */
export async function fetchLiveOsmHotels(
  city: string
): Promise<{ name: string; district: string; country: string }[]> {
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
      `hotel ${city}`
    )}&limit=10`;
    const res = await fetchWithTimeout(url, {}, 3500);
    if (!res.ok) return [];
    const json = (await res.json()) as {
      features?: {
        properties?: {
          name?: string;
          district?: string;
          suburb?: string;
          city?: string;
          country?: string;
        };
      }[];
    };
    const seen = new Set<string>();
    const results: { name: string; district: string; country: string }[] = [];

    for (const f of json.features || []) {
      const p = f.properties;
      const name = p?.name?.trim();
      if (!name || seen.has(name.toLowerCase())) continue;
      if (name.toLowerCase().includes("road") || name.toLowerCase().includes("street"))
        continue;
      seen.add(name.toLowerCase());
      results.push({
        name,
        district: p?.district || p?.suburb || p?.city || "City Center",
        country: p?.country || "",
      });
      if (results.length >= 6) break;
    }
    return results;
  } catch {
    return [];
  }
}

/** Free zero-key global airport/city search via Travelpayouts Places2 */
export async function fetchLiveAirports(query: string): Promise<Airport[]> {
  if (!query || query.trim().length < 2) return [];
  try {
    const url = `https://autocomplete.travelpayouts.com/places2?term=${encodeURIComponent(
      query.trim()
    )}&locale=en&types[]=airport&types[]=city`;
    const res = await fetchWithTimeout(url, {}, 2500);
    if (!res.ok) return [];
    const rows = (await res.json()) as {
      code?: string;
      name?: string;
      city_name?: string;
      country_name?: string;
      type?: string;
    }[];
    return rows
      .filter((r) => r.code && r.name)
      .slice(0, 8)
      .map((r) => ({
        code: (r.code || "").toUpperCase(),
        city: r.city_name || r.name || "",
        country: r.country_name || "Global",
        name: r.type === "airport" ? r.name || "" : `${r.name} All Airports`,
        region: "Asia Pacific" as const,
      }));
  } catch {
    return [];
  }
}

/** Free zero-key live currency exchange rates via Open ER-API */
export async function fetchLiveFxRates(): Promise<Record<CurrencyCode, number> | null> {
  try {
    const res = await fetchWithTimeout(
      "https://open.er-api.com/v6/latest/INR",
      {},
      3000
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      rates?: Record<string, number>;
    };
    const r = data.rates;
    if (!r?.USD || !r?.EUR) return null;
    return {
      INR: 1,
      USD: r.USD,
      EUR: r.EUR,
      GBP: r.GBP || 0.0094,
      AED: r.AED || 0.0437,
      SGD: r.SGD || 0.0159,
    };
  } catch {
    return null;
  }
}

/** Free zero-key Ryanair FareFinder API for live European cheapest one-way fares */
export async function fetchRyanairLiveFares(params: {
  origin: string;
  destination: string;
  departureDate: string;
}): Promise<LiveFlightQuote[]> {
  try {
    const origCode = params.origin === "LHR" || params.origin === "LGW" ? "STN" : params.origin;
    const destCode = params.destination === "LHR" || params.destination === "LGW" ? "STN" : params.destination;
    const d = new Date(params.departureDate || Date.now());
    const fromStr = d.toISOString().split("T")[0];
    const toDate = new Date(d.getTime() + 10 * 86400000);
    const toStr = toDate.toISOString().split("T")[0];

    const url = `https://www.ryanair.com/api/farfnd/v4/oneWayFares?departureAirportIataCode=${encodeURIComponent(
      origCode
    )}&arrivalAirportIataCode=${encodeURIComponent(
      destCode
    )}&outboundDepartureDateFrom=${fromStr}&outboundDepartureDateTo=${toStr}&currency=EUR`;

    const res = await fetchWithTimeout(url, { headers: UA_HEADER }, 3500);
    if (!res.ok) return [];
    const json = (await res.json()) as {
      fares?: {
        outbound?: {
          departureAirport?: { iataCode?: string };
          arrivalAirport?: { iataCode?: string };
          departureDate?: string;
          arrivalDate?: string;
          flightNumber?: string;
          price?: { value?: number };
        };
      }[];
    };

    const eurToInr = 91;
    return (json.fares || [])
      .slice(0, 3)
      .map((f) => {
        const ob = f.outbound;
        if (!ob?.price?.value || !ob.departureDate || !ob.arrivalDate) return null;
        const depMs = new Date(ob.departureDate).getTime();
        const arrMs = new Date(ob.arrivalDate).getTime();
        const durationMins = Math.max(45, Math.round((arrMs - depMs) / 60000));
        return {
          providerLabel: "Ryanair Live API",
          airlineCode: "FR",
          airlineName: "Ryanair",
          flightNumber: ob.flightNumber || "FR-101",
          origin: ob.departureAirport?.iataCode || origCode,
          destination: ob.arrivalAirport?.iataCode || destCode,
          departureTime: ob.departureDate.slice(11, 16),
          arrivalTime: ob.arrivalDate.slice(11, 16),
          durationMins,
          stops: 0,
          priceINR: Math.round((ob.price.value * eurToInr) / 10) * 10,
        };
      })
      .filter((x): x is LiveFlightQuote => x !== null);
  } catch {
    return [];
  }
}

/** Optional Free Travelpayouts Aviasales Cheapest Flights API (when TRAVELPAYOUTS_API_TOKEN is set) */
export async function fetchTravelpayoutsCheapestFares(params: {
  origin: string;
  destination: string;
  departureDate: string;
}): Promise<LiveFlightQuote[]> {
  const token = process.env.TRAVELPAYOUTS_API_TOKEN;
  if (!token) return [];
  try {
    const url = `https://api.travelpayouts.com/aviasales/v3/prices_for_dates?origin=${encodeURIComponent(
      params.origin
    )}&destination=${encodeURIComponent(
      params.destination
    )}&departure_at=${encodeURIComponent(
      params.departureDate.slice(0, 7)
    )}&currency=inr&sorting=price&direct=false&limit=5&token=${encodeURIComponent(
      token
    )}`;
    const res = await fetchWithTimeout(url, {}, 3500);
    if (!res.ok) return [];
    const json = (await res.json()) as {
      data?: {
        airline?: string;
        flight_number?: string;
        departure_at?: string;
        duration?: number;
        transfers?: number;
        price?: number;
      }[];
    };
    return (json.data || [])
      .filter((item) => item.price && item.airline)
      .map((item) => ({
        providerLabel: "Travelpayouts Aviasales Live",
        airlineCode: item.airline || "AI",
        airlineName: item.airline || "Partner Airline",
        flightNumber: `${item.airline}-${item.flight_number || "204"}`,
        origin: params.origin,
        destination: params.destination,
        departureTime: (item.departure_at || "").slice(11, 16) || "08:30",
        arrivalTime: "12:15",
        durationMins: item.duration || 165,
        stops: item.transfers || 0,
        priceINR: Math.round(item.price || 0),
      }));
  } catch {
    return [];
  }
}

/** Optional Free-Tier SerpApi Google Flights (when SERPAPI_API_KEY is set) */
export async function fetchSerpApiGoogleFlights(params: {
  origin: string;
  destination: string;
  departureDate: string;
}): Promise<LiveFlightQuote[]> {
  const apiKey = process.env.SERPAPI_API_KEY;
  if (!apiKey) return [];
  try {
    const url = `https://serpapi.com/search.json?engine=google_flights&departure_id=${encodeURIComponent(
      params.origin
    )}&arrival_id=${encodeURIComponent(
      params.destination
    )}&outbound_date=${encodeURIComponent(
      params.departureDate
    )}&type=2&currency=INR&api_key=${encodeURIComponent(apiKey)}`;
    const res = await fetchWithTimeout(url, {}, 4500);
    if (!res.ok) return [];
    const json = (await res.json()) as {
      best_flights?: {
        price?: number;
        total_duration?: number;
        flights?: {
          airline?: string;
          flight_number?: string;
          departure_airport?: { time?: string };
          arrival_airport?: { time?: string };
        }[];
      }[];
    };
    return (json.best_flights || []).slice(0, 4).map((bf) => {
      const legs = bf.flights || [];
      const first = legs[0];
      const last = legs[legs.length - 1];
      return {
        providerLabel: "Google Flights (SerpApi)",
        airlineCode: (first?.flight_number || "GF").split(" ")[0] || "GF",
        airlineName: first?.airline || "Global Carrier",
        flightNumber: first?.flight_number || "GF-100",
        origin: params.origin,
        destination: params.destination,
        departureTime: (first?.departure_airport?.time || "09:00").slice(-5),
        arrivalTime: (last?.arrival_airport?.time || "13:30").slice(-5),
        durationMins: bf.total_duration || 210,
        stops: Math.max(0, legs.length - 1),
        priceINR: Math.round(bf.price || 0),
      };
    });
  } catch {
    return [];
  }
}

/** Optional Amadeus Self-Service Live Flight Offers (when AMADEUS_CLIENT_ID & SECRET are configured) */
export async function fetchAmadeusFlightOffers(params: {
  origin: string;
  destination: string;
  departureDate: string;
  adults: number;
}): Promise<LiveFlightQuote[] | null> {
  const clientId = process.env.AMADEUS_CLIENT_ID;
  const clientSecret = process.env.AMADEUS_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  const baseHost =
    process.env.AMADEUS_ENV === "production"
      ? "https://api.amadeus.com"
      : "https://test.api.amadeus.com";

  try {
    const tokenRes = await fetchWithTimeout(
      `${baseHost}/v1/security/oauth2/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "client_credentials",
          client_id: clientId,
          client_secret: clientSecret,
        }),
      },
      4000
    );
    if (!tokenRes.ok) return null;
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) return null;

    const searchUrl = `${baseHost}/v2/shopping/flight-offers?originLocationCode=${encodeURIComponent(
      params.origin
    )}&destinationLocationCode=${encodeURIComponent(
      params.destination
    )}&departureDate=${encodeURIComponent(params.departureDate)}&adults=${
      params.adults
    }&currencyCode=INR&max=6`;

    const offersRes = await fetchWithTimeout(
      searchUrl,
      { headers: { Authorization: `Bearer ${tokenData.access_token}` } },
      5000
    );
    if (!offersRes.ok) return null;
    const offersJson = (await offersRes.json()) as {
      data?: {
        price?: { total?: string };
        itineraries?: {
          segments?: {
            carrierCode?: string;
            number?: string;
            departure?: { at?: string };
            arrival?: { at?: string };
          }[];
        }[];
      }[];
    };

    return (offersJson.data || []).map((offer) => {
      const segs = offer.itineraries?.[0]?.segments || [];
      const first = segs[0];
      const last = segs[segs.length - 1];
      return {
        providerLabel: "Amadeus Live GDS",
        airlineCode: first?.carrierCode || "AI",
        airlineName: first?.carrierCode || "Amadeus Carrier",
        flightNumber: `${first?.carrierCode || "AI"}-${first?.number || "101"}`,
        origin: params.origin,
        destination: params.destination,
        departureTime: (first?.departure?.at || "08:00").slice(11, 16),
        arrivalTime: (last?.arrival?.at || "11:00").slice(11, 16),
        durationMins: 180,
        stops: Math.max(0, segs.length - 1),
        priceINR: Math.round(Number(offer.price?.total || 0)),
      };
    });
  } catch {
    return null;
  }
}
