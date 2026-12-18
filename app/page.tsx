import { Suspense } from "react";
import { connection } from "next/server";
import TravelShell from "@/components/TravelShell";
import { searchGlobalFlights } from "@/lib/fare-engine";
import {
  HOLIDAY_PACKAGES,
  searchBuses,
  searchCabs,
  searchHotels,
} from "@/lib/travel-catalog";

async function getInitialHomeSnapshot() {
  await connection();
  const now = Date.now();
  const defaultDate = new Date(now + 7 * 86400000).toISOString().split("T")[0];
  const defaultReturnDate = new Date(now + 12 * 86400000)
    .toISOString()
    .split("T")[0];

  const initialFlightData = searchGlobalFlights({
    origin: "DEL",
    destination: "DXB",
    departureDate: defaultDate,
    cabinClass: "Economy",
    specialFare: "Regular",
    passengers: 1,
  });

  return {
    defaultDate,
    defaultReturnDate,
    initialFlightData,
    initialHotels: searchHotels("Dubai", 2),
    initialCabs: searchCabs({
      tripMode: "hire",
      from: "Hyderabad Airport (HYD)",
      to: "Banjara Hills, Hyderabad",
    }),
    initialBuses: searchBuses("New Delhi", "Jaipur"),
  };
}

async function HomeContent() {
  const data = await getInitialHomeSnapshot();
  return (
    <TravelShell
      initialFlightData={data.initialFlightData}
      initialHotels={data.initialHotels}
      initialCabs={data.initialCabs}
      initialBuses={data.initialBuses}
      initialPackages={HOLIDAY_PACKAGES}
      defaultDate={data.defaultDate}
      defaultReturnDate={data.defaultReturnDate}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f6f8fb] flex items-center justify-center text-sm font-bold text-[#0b1f3a]">
          Loading JourneyEasyTours FareRadar...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
