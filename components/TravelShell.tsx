"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  Briefcase,
  CheckCircle2,
  Palmtree,
  Trash2,
  X,
} from "lucide-react";
import Navbar from "./Navbar";
import AuthModal from "./AuthModal";
import SearchConsole, {
  type BusSearchQuery,
  type CabSearchQuery,
  type FlightSearchQuery,
  type HotelSearchQuery,
} from "./SearchConsole";
import FlightsResults, { type SavedTripItem } from "./FlightsResults";
import HotelsResults from "./HotelsResults";
import CabsResults from "./CabsResults";
import BusesResults from "./BusesResults";
import HolidaysSection from "./HolidaysSection";
import TrustAndDealsSection from "./TrustAndDealsSection";
import { formatMoney } from "@/lib/currency";
import type {
  Airport,
  BusResult,
  CabOption,
  CurrencyCode,
  DailyFarePoint,
  FlightItinerary,
  HolidayInquiryRecord,
  HolidayPackage,
  HotelResult,
  TravelVertical,
  UserProfile,
} from "@/lib/types";

interface FareAlert {
  id: string;
  route: string;
  targetINR: number;
  email: string;
  createdAt: string;
}

interface FlightSearchStatePayload {
  origin: Airport;
  destination: Airport;
  itineraries: FlightItinerary[];
  calendar: DailyFarePoint[];
  fareRadarSummary: {
    cheapestINR: number;
    avgCompetitorINR: number;
    maxSavingsINR: number;
    directAvailable: boolean;
    splitTicketSavingsAvailable: boolean;
  };
  multiCityLegs?: {
    legIndex: number;
    origin: Airport;
    destination: Airport;
    itineraries: FlightItinerary[];
  }[];
  dataSource?: string;
}

interface TravelShellProps {
  initialFlightData: FlightSearchStatePayload;
  initialHotels: HotelResult[];
  initialCabs: CabOption[];
  initialBuses: BusResult[];
  initialPackages: HolidayPackage[];
  defaultDate: string;
  defaultReturnDate: string;
}

export default function TravelShell({
  initialFlightData,
  initialHotels,
  initialCabs,
  initialBuses,
  initialPackages,
  defaultDate,
  defaultReturnDate,
}: TravelShellProps) {
  const [activeVertical, setActiveVertical] =
    useState<TravelVertical>("flights");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");

  // User Auth State
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  // Search states
  const [flightQuery, setFlightQuery] = useState<FlightSearchQuery>({
    tripType: "one-way",
    origin: initialFlightData.origin.code,
    destination: initialFlightData.destination.code,
    departureDate: defaultDate,
    returnDate: defaultReturnDate,
    multiCityLegs: [
      {
        id: "leg-1",
        origin: "HYD",
        destination: "DXB",
        departureDate: defaultDate,
      },
      {
        id: "leg-2",
        origin: "DXB",
        destination: "HYD",
        departureDate: defaultReturnDate,
      },
    ],
    passengers: 1,
    cabinClass: "Economy",
    specialFare: "Regular",
    nonStopOnly: false,
  });

  const [hotelQuery, setHotelQuery] = useState<HotelSearchQuery>({
    city: "Dubai",
    checkIn: defaultDate,
    checkOut: defaultReturnDate,
    rooms: 1,
    guests: 2,
  });

  const [cabQuery, setCabQuery] = useState<CabSearchQuery>({
    tripMode: "hire",
    from: "Hyderabad Airport (HYD)",
    to: "Banjara Hills, Hyderabad",
    pickupDate: defaultDate,
    pickupTime: "10:00",
    dropoffDate: defaultReturnDate,
    dropoffTime: "10:00",
    driverAged25To70: true,
    differentDropoff: false,
  });

  const [busQuery, setBusQuery] = useState<BusSearchQuery>({
    from: "New Delhi",
    to: "Jaipur",
    travelDate: defaultDate,
  });

  // Live results states
  const [flightData, setFlightData] =
    useState<FlightSearchStatePayload>(initialFlightData);
  const [hotels, setHotels] = useState<HotelResult[]>(initialHotels);
  const [hotelSource, setHotelSource] = useState<string>("Partner Catalog");
  const [cabs, setCabs] = useState<CabOption[]>(initialCabs);
  const [cabSource, setCabSource] = useState<string>("Fixed Tariff Engine");
  const [buses, setBuses] = useState<BusResult[]>(initialBuses);
  const [busSource, setBusSource] = useState<string>("Schedule + Seat Inventory");
  const [loadingResults, setLoadingResults] = useState(false);

  // Holidays filter & modal state
  const [holidayRegion, setHolidayRegion] = useState("All");
  const [holidayCategory, setHolidayCategory] = useState("All");
  const [selectedHolidayPkg, setSelectedHolidayPkg] =
    useState<HolidayPackage | null>(null);

  // Trips, Inquiries, and Fare Alerts
  const [savedTrips, setSavedTrips] = useState<SavedTripItem[]>([]);
  const [holidayInquiries, setHolidayInquiries] = useState<
    HolidayInquiryRecord[]
  >([]);
  const [fareAlerts, setFareAlerts] = useState<FareAlert[]>([]);
  const [tripsDrawerOpen, setTripsDrawerOpen] = useState(false);
  const [alertsModalOpen, setAlertsModalOpen] = useState(false);
  const [alertDraft, setAlertDraft] = useState<{
    route: string;
    targetINR: number;
  }>({
    route: `${initialFlightData.origin.code} → ${initialFlightData.destination.code}`,
    targetINR: Math.round(initialFlightData.fareRadarSummary.cheapestINR * 0.92),
  });
  const [alertEmail, setAlertEmail] = useState("");
  const [alertSavedToast, setAlertSavedToast] = useState(false);

  async function runFlightSearch(q: FlightSearchQuery) {
    setFlightQuery(q);
    setActiveVertical("flights");
    setLoadingResults(true);
    try {
      const qs = new URLSearchParams({
        tripType: q.tripType,
        origin: q.origin,
        destination: q.destination,
        date: q.departureDate,
        cabin: q.cabinClass,
        specialFare: q.specialFare,
        passengers: String(q.passengers),
      });
      if (q.tripType === "multi-city") {
        qs.set("legs", JSON.stringify(q.multiCityLegs));
      }
      const res = await fetch(`/api/flights/search?${qs.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setFlightData(json);
      }
    } finally {
      setLoadingResults(false);
    }
  }

  async function runHotelSearch(q: HotelSearchQuery) {
    setHotelQuery(q);
    setActiveVertical("hotels");
    setLoadingResults(true);
    try {
      const qs = new URLSearchParams({
        city: q.city,
        guests: String(q.guests),
      });
      const res = await fetch(`/api/hotels/search?${qs.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setHotels(json.hotels);
        if (json.dataSource) setHotelSource(json.dataSource);
      }
    } finally {
      setLoadingResults(false);
    }
  }

  async function runCabSearch(q: CabSearchQuery) {
    setCabQuery(q);
    setActiveVertical("cabs");
    setLoadingResults(true);
    try {
      const d1 = new Date(q.pickupDate).getTime();
      const d2 = new Date(q.dropoffDate).getTime();
      const days =
        Number.isFinite(d1) && Number.isFinite(d2) && d2 > d1
          ? Math.max(1, Math.round((d2 - d1) / 86400000))
          : 2;

      const qs = new URLSearchParams({
        mode: q.tripMode,
        from: q.from,
        to: q.to,
        days: String(days),
      });
      const res = await fetch(`/api/cabs/search?${qs.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setCabs(json.cabs);
        if (json.dataSource) setCabSource(json.dataSource);
      }
    } finally {
      setLoadingResults(false);
    }
  }

  async function runBusSearch(q: BusSearchQuery) {
    setBusQuery(q);
    setActiveVertical("buses");
    setLoadingResults(true);
    try {
      const qs = new URLSearchParams({
        from: q.from,
        to: q.to,
      });
      const res = await fetch(`/api/buses/search?${qs.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setBuses(json.buses);
        if (json.dataSource) setBusSource(json.dataSource);
      }
    } finally {
      setLoadingResults(false);
    }
  }

  async function handleSignOut() {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setUser(null);
  }

  const handleOpenAlertModal = (routeLabel: string, targetINR: number) => {
    setAlertDraft({ route: routeLabel, targetINR });
    setAlertSavedToast(false);
    setAlertsModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeVertical={activeVertical}
        onSelectVertical={(v) => setActiveVertical(v)}
        currency={currency}
        onCurrencyChange={setCurrency}
        user={user}
        savedTripsCount={savedTrips.length + holidayInquiries.length}
        alertsCount={fareAlerts.length}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
        onOpenTripsDrawer={() => setTripsDrawerOpen(true)}
        onOpenAlertsModal={() => setAlertsModalOpen(true)}
      />

      <SearchConsole
        activeVertical={activeVertical}
        onSelectVertical={(v) => setActiveVertical(v)}
        flightQuery={flightQuery}
        onFlightQueryChange={setFlightQuery}
        onSearchFlights={runFlightSearch}
        hotelQuery={hotelQuery}
        onSearchHotels={runHotelSearch}
        cabQuery={cabQuery}
        onSearchCabs={runCabSearch}
        busQuery={busQuery}
        onSearchBuses={runBusSearch}
        onFilterHolidays={(region, category) => {
          setHolidayRegion(region);
          setHolidayCategory(category);
          setActiveVertical("holidays");
        }}
        onOpenCustomHolidayForm={() => {
          setSelectedHolidayPkg(initialPackages[0]);
        }}
      />

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {activeVertical === "flights" && (
          <FlightsResults
            key={`${flightData.origin.code}-${flightData.destination.code}-${flightQuery.nonStopOnly}-${flightQuery.tripType}`}
            origin={flightData.origin}
            destination={flightData.destination}
            selectedDate={flightQuery.departureDate}
            passengers={flightQuery.passengers}
            itineraries={flightData.itineraries}
            calendar={flightData.calendar}
            fareRadarSummary={flightData.fareRadarSummary}
            multiCityLegs={flightData.multiCityLegs}
            dataSource={flightData.dataSource}
            currency={currency}
            loading={loadingResults}
            initialNonStopOnly={flightQuery.nonStopOnly}
            onSelectDate={(isoDate) =>
              runFlightSearch({ ...flightQuery, departureDate: isoDate })
            }
            onCreateAlert={handleOpenAlertModal}
            onBookFlight={(item) => setSavedTrips((p) => [item, ...p])}
          />
        )}

        {activeVertical === "hotels" && (
          <HotelsResults
            city={hotelQuery.city}
            guests={hotelQuery.guests}
            rooms={hotelQuery.rooms}
            hotels={hotels}
            currency={currency}
            loading={loadingResults}
            dataSource={hotelSource}
            onBookHotel={(item) => setSavedTrips((p) => [item, ...p])}
          />
        )}

        {activeVertical === "cabs" && (
          <CabsResults
            tripMode={cabQuery.tripMode}
            from={cabQuery.from}
            to={cabQuery.to}
            cabs={cabs}
            currency={currency}
            loading={loadingResults}
            dataSource={cabSource}
            onBookCab={(item) => setSavedTrips((p) => [item, ...p])}
          />
        )}

        {activeVertical === "buses" && (
          <BusesResults
            from={busQuery.from}
            to={busQuery.to}
            travelDate={busQuery.travelDate}
            buses={buses}
            currency={currency}
            loading={loadingResults}
            dataSource={busSource}
            onBookBus={(item) => setSavedTrips((p) => [item, ...p])}
          />
        )}

        <HolidaysSection
          packages={initialPackages}
          currency={currency}
          defaultTravelDate={defaultReturnDate}
          regionFilter={holidayRegion}
          categoryFilter={holidayCategory}
          onRegionChange={setHolidayRegion}
          onCategoryChange={setHolidayCategory}
          selectedPackage={selectedHolidayPkg}
          onSelectPackage={setSelectedHolidayPkg}
          onInquirySubmitted={(rec) =>
            setHolidayInquiries((prev) => [rec, ...prev])
          }
        />

        <TrustAndDealsSection
          currency={currency}
          onQuickFlightSearch={(orig, dest) => {
            runFlightSearch({
              ...flightQuery,
              tripType: "one-way",
              origin: orig,
              destination: dest,
            });
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </main>

      {/* Profile Authentication Modal */}
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(u) => setUser(u)}
      />

      {/* My Trips & Holiday Inquiries Drawer */}
      {tripsDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto shadow-2xl flex flex-col">
            <div className="bg-[#05203C] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#60A5FA]" />
                <h3 className="font-extrabold text-base">
                  My Trips &amp; Holiday Inquiries
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTripsDrawerOpen(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-6 flex-1">
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Palmtree className="w-4 h-4 text-[#0062E3]" />
                  Holiday Package Inquiries ({holidayInquiries.length})
                </h4>
                {holidayInquiries.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-4 border border-slate-200">
                    Click any holiday package card to submit a custom quote inquiry.
                  </p>
                ) : (
                  holidayInquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-extrabold text-[#0062E3]">
                          {inq.referenceNumber}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-[#0C8346]">
                          {inq.status}
                        </span>
                      </div>
                      <div className="font-bold text-sm text-[#05203C]">
                        {inq.packageTitle}
                      </div>
                      <div className="text-xs text-slate-600">
                        {inq.fullName} · {inq.adults}A/{inq.children}C ·{" "}
                        {inq.travelDate} from {inq.departureCity}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Reserved Tickets &amp; Stays ({savedTrips.length})
                </h4>
                {savedTrips.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-4 border border-slate-200">
                    No reservations yet. Select a flight, hotel, cab, or bus seat to lock in your fare.
                  </p>
                ) : (
                  savedTrips.map((trip) => (
                    <div
                      key={trip.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="uppercase text-[10px] font-extrabold px-2 py-0.5 rounded bg-[#05203C] text-white">
                          {trip.type}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#0062E3]">
                          {trip.refCode}
                        </span>
                      </div>
                      <div className="font-bold text-sm text-[#05203C]">
                        {trip.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {trip.subtitle}
                      </div>
                      <div className="font-mono text-sm font-extrabold text-[#05203C] pt-1">
                        {formatMoney(trip.priceINR, currency)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fare Alerts Modal */}
      {alertsModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#05203C] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#60A5FA]" />
                <h3 className="font-extrabold text-base">
                  Price Drop Alerts
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAlertsModalOpen(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setFareAlerts((prev) => [
                    {
                      id: `alt-${Date.now()}`,
                      route: alertDraft.route,
                      targetINR: alertDraft.targetINR,
                      email: alertEmail,
                      createdAt: new Date().toLocaleDateString(),
                    },
                    ...prev,
                  ]);
                  setAlertEmail("");
                  setAlertSavedToast(true);
                }}
                className="space-y-3"
              >
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">
                    Route
                  </label>
                  <input
                    type="text"
                    required
                    value={alertDraft.route}
                    onChange={(e) =>
                      setAlertDraft((p) => ({ ...p, route: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">
                    Alert me when fare drops below (INR equivalent)
                  </label>
                  <input
                    type="number"
                    required
                    value={alertDraft.targetINR}
                    onChange={(e) =>
                      setAlertDraft((p) => ({
                        ...p,
                        targetINR: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">
                    Notification Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder={user?.email || "you@example.com"}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold text-sm cursor-pointer"
                >
                  Create Price Alert
                </button>
              </form>

              {alertSavedToast && (
                <div className="flex items-center gap-2 text-xs font-bold text-[#0C8346] bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Watching {alertDraft.route} for fare drops!
                </div>
              )}

              {fareAlerts.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-500 uppercase">
                    Active Alerts
                  </div>
                  {fareAlerts.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between text-xs bg-slate-50 rounded-xl px-3 py-2 border border-slate-200"
                    >
                      <div>
                        <span className="font-bold text-[#05203C]">
                          {a.route}
                        </span>{" "}
                        · under {formatMoney(a.targetINR, currency)}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setFareAlerts((p) => p.filter((x) => x.id !== a.id))
                        }
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label="Delete alert"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
