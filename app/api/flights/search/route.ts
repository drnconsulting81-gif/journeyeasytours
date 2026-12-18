import type { NextRequest } from "next/server";
import { findAirport } from "@/lib/airports";
import { searchGlobalFlights } from "@/lib/fare-engine";
import {
  fetchAmadeusFlightOffers,
  fetchRyanairLiveFares,
  fetchSerpApiGoogleFlights,
  fetchTravelpayoutsCheapestFares,
  type LiveFlightQuote,
} from "@/lib/live-providers";
import type {
  CabinClass,
  FlightItinerary,
  MultiCityLegInput,
  SpecialFareType,
} from "@/lib/types";

function mapLiveQuoteToItinerary(
  q: LiveFlightQuote,
  idx: number,
  passengers: number
): FlightItinerary {
  const orig = findAirport(q.origin);
  const dest = findAirport(q.destination);
  const totalINR = Math.max(1200, q.priceINR * passengers);
  const baseFareINR = Math.round(totalINR * 0.82);
  const taxesINR = totalINR - baseFareINR;
  const marketAvgINR = Math.round(totalINR * 1.07);

  return {
    id: `live-${q.airlineCode}-${idx}-${q.departureTime}`,
    legs: [
      {
        flightNumber: q.flightNumber,
        airlineCode: q.airlineCode,
        airlineName: q.airlineName,
        aircraft: "Airbus / Boeing Jet",
        origin: orig.code,
        originCity: orig.city,
        destination: dest.code,
        destinationCity: dest.city,
        departureTime: q.departureTime,
        arrivalTime: q.arrivalTime,
        durationMins: q.durationMins,
      },
    ],
    stops: q.stops,
    totalDurationMins: q.durationMins,
    departureTime: q.departureTime,
    arrivalTime: q.arrivalTime,
    arrivalDayOffset: 0,
    lowestFareINR: totalINR,
    marketAvgINR,
    competitorPrices: {
      ixigoINR: Math.round(totalINR * 1.05),
      skyscannerINR: Math.round(totalINR * 1.06),
      mmtINR: Math.round(totalINR * 1.08),
    },
    fareOptions: [
      {
        id: `live-fo-${idx}`,
        provider: `${q.providerLabel} · Zero-Fee`,
        providerType: "zero-fee",
        fareName: "Live Cheapest API Fare",
        baseFareINR,
        taxesINR,
        convenienceFeeINR: 0,
        totalINR,
        refundable: false,
        cabinBaggage: "7 kg",
        checkInBaggage: q.airlineCode === "FR" ? "Cabin Included" : "20 kg",
        seatSelection: "Standard",
        mealIncluded: false,
        tag: "Live API Fare",
      },
    ],
    smartScore: 95,
    co2Kg: Math.round(q.durationMins * 0.85),
    badges: [q.providerLabel, q.stops === 0 ? "Non-Stop" : `${q.stops} Stop`, "₹0 Fee"],
    isSplitTicket: false,
    refundable: false,
    freeMeal: false,
    baggageAllowance: q.airlineCode === "FR" ? "Cabin + 10kg option" : "20 kg",
  };
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const tripType = sp.get("tripType") || "one-way";
  const cabinClass = (sp.get("cabin") as CabinClass) || "Economy";
  const specialFare = (sp.get("specialFare") as SpecialFareType) || "Regular";
  const passengers = Math.max(1, Number(sp.get("passengers") || "1") || 1);

  if (tripType === "multi-city" && sp.get("legs")) {
    try {
      const parsedLegs = JSON.parse(sp.get("legs") || "[]") as MultiCityLegInput[];
      if (Array.isArray(parsedLegs) && parsedLegs.length > 0) {
        const legResults = parsedLegs.map((leg, idx) => ({
          legIndex: idx,
          legInput: leg,
          ...searchGlobalFlights({
            origin: leg.origin,
            destination: leg.destination,
            departureDate: leg.departureDate,
            cabinClass,
            specialFare,
            passengers,
          }),
        }));

        const primary = legResults[0];
        const combinedCheapestINR = legResults.reduce(
          (acc, r) => acc + r.fareRadarSummary.cheapestINR,
          0
        );
        const combinedCompetitorINR = legResults.reduce(
          (acc, r) => acc + r.fareRadarSummary.avgCompetitorINR,
          0
        );

        return Response.json({
          ...primary,
          multiCityLegs: legResults,
          fareRadarSummary: {
            ...primary.fareRadarSummary,
            cheapestINR: combinedCheapestINR,
            avgCompetitorINR: combinedCompetitorINR,
            maxSavingsINR: Math.max(0, combinedCompetitorINR - combinedCheapestINR),
          },
          dataSource: "FareRadar Multi-City Engine",
        });
      }
    } catch {
      // fall through
    }
  }

  const origin = sp.get("origin") || "DEL";
  const destination = sp.get("destination") || "DXB";
  const departureDate =
    sp.get("date") || new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];

  const [baseData, ryanairQuotes, tpQuotes, serpQuotes, amadeusQuotes] =
    await Promise.all([
      Promise.resolve(
        searchGlobalFlights({
          origin,
          destination,
          departureDate,
          cabinClass,
          specialFare,
          passengers,
        })
      ),
      fetchRyanairLiveFares({ origin, destination, departureDate }),
      fetchTravelpayoutsCheapestFares({ origin, destination, departureDate }),
      fetchSerpApiGoogleFlights({ origin, destination, departureDate }),
      fetchAmadeusFlightOffers({
        origin,
        destination,
        departureDate,
        adults: passengers,
      }),
    ]);

  const liveQuotes: LiveFlightQuote[] = [
    ...(amadeusQuotes || []),
    ...serpQuotes,
    ...tpQuotes,
    ...ryanairQuotes,
  ];

  const liveItineraries = liveQuotes.map((q, idx) =>
    mapLiveQuoteToItinerary(q, idx, passengers)
  );

  const mergedItineraries = [...liveItineraries, ...baseData.itineraries].sort(
    (a, b) => a.lowestFareINR - b.lowestFareINR
  );

  const activeSources = Array.from(
    new Set(liveQuotes.map((q) => q.providerLabel))
  );

  const cheapestINR = mergedItineraries[0]?.lowestFareINR || baseData.fareRadarSummary.cheapestINR;
  const avgCompetitorINR =
    mergedItineraries[0]?.marketAvgINR || baseData.fareRadarSummary.avgCompetitorINR;

  return Response.json({
    ...baseData,
    itineraries: mergedItineraries,
    fareRadarSummary: {
      ...baseData.fareRadarSummary,
      cheapestINR,
      avgCompetitorINR,
      maxSavingsINR: Math.max(
        baseData.fareRadarSummary.maxSavingsINR,
        avgCompetitorINR - cheapestINR
      ),
    },
    dataSource:
      activeSources.length > 0
        ? `${activeSources.join(" + ")} + FareRadar`
        : "FareRadar Global Engine",
    liveOfferCount: liveQuotes.length,
  });
}
