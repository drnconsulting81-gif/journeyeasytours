"use client";

import React, { useState } from "react";
import {
  ArrowLeftRight,
  Bus,
  Calendar,
  Car,
  CheckCircle2,
  Hotel,
  MapPin,
  Palmtree,
  Plane,
  Plus,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import AirportInput from "./AirportInput";
import { GLOBAL_AIRPORTS } from "@/lib/airports";
import { POPULAR_BUS_CITIES, POPULAR_HOTEL_CITIES } from "@/lib/travel-catalog";
import type {
  CabinClass,
  MultiCityLegInput,
  SpecialFareType,
  TravelVertical,
  TripType,
} from "@/lib/types";

export interface FlightSearchQuery {
  tripType: TripType;
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  multiCityLegs: MultiCityLegInput[];
  passengers: number;
  cabinClass: CabinClass;
  specialFare: SpecialFareType;
  nonStopOnly: boolean;
}

export interface HotelSearchQuery {
  city: string;
  checkIn: string;
  checkOut: string;
  rooms: number;
  guests: number;
}

export interface CabSearchQuery {
  tripMode: "hire" | "airport" | "outstation";
  from: string;
  to: string;
  pickupDate: string;
  pickupTime: string;
  dropoffDate: string;
  dropoffTime: string;
  driverAged25To70: boolean;
  differentDropoff: boolean;
}

export interface BusSearchQuery {
  from: string;
  to: string;
  travelDate: string;
}

interface SearchConsoleProps {
  activeVertical: TravelVertical;
  onSelectVertical: (v: TravelVertical) => void;
  flightQuery: FlightSearchQuery;
  onFlightQueryChange: (q: FlightSearchQuery) => void;
  onSearchFlights: (q: FlightSearchQuery) => void;
  hotelQuery: HotelSearchQuery;
  onSearchHotels: (q: HotelSearchQuery) => void;
  cabQuery: CabSearchQuery;
  onSearchCabs: (q: CabSearchQuery) => void;
  busQuery: BusSearchQuery;
  onSearchBuses: (q: BusSearchQuery) => void;
  onFilterHolidays: (region: string, category: string) => void;
  onOpenCustomHolidayForm: () => void;
}

const TABS: { id: TravelVertical; label: string; icon: React.ReactNode }[] = [
  { id: "flights", label: "Flights", icon: <Plane className="w-4 h-4" /> },
  { id: "hotels", label: "Hotels", icon: <Hotel className="w-4 h-4" /> },
  { id: "cabs", label: "Cabs & Car Hire", icon: <Car className="w-4 h-4" /> },
  { id: "buses", label: "Buses", icon: <Bus className="w-4 h-4" /> },
  { id: "holidays", label: "Holidays", icon: <Palmtree className="w-4 h-4" /> },
];

export default function SearchConsole({
  activeVertical,
  onSelectVertical,
  flightQuery,
  onFlightQueryChange,
  onSearchFlights,
  hotelQuery,
  onSearchHotels,
  cabQuery,
  onSearchCabs,
  busQuery,
  onSearchBuses,
  onFilterHolidays,
  onOpenCustomHolidayForm,
}: SearchConsoleProps) {
  const fState = flightQuery;
  const setFState = (
    updater: FlightSearchQuery | ((prev: FlightSearchQuery) => FlightSearchQuery)
  ) => {
    if (typeof updater === "function") {
      onFlightQueryChange(updater(flightQuery));
    } else {
      onFlightQueryChange(updater);
    }
  };

  const [hState, setHState] = useState<HotelSearchQuery>(hotelQuery);
  const [cState, setCState] = useState<CabSearchQuery>(cabQuery);
  const [bState, setBState] = useState<BusSearchQuery>(busQuery);
  const [travelerOpen, setTravelerOpen] = useState(false);

  const swapAirports = () => {
    setFState((prev) => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin,
    }));
  };

  const swapMultiLeg = (legId: string) => {
    setFState((prev) => ({
      ...prev,
      multiCityLegs: prev.multiCityLegs.map((l) =>
        l.id === legId
          ? { ...l, origin: l.destination, destination: l.origin }
          : l
      ),
    }));
  };

  const updateMultiLeg = (
    legId: string,
    patch: Partial<MultiCityLegInput>
  ) => {
    setFState((prev) => ({
      ...prev,
      multiCityLegs: prev.multiCityLegs.map((l) =>
        l.id === legId ? { ...l, ...patch } : l
      ),
    }));
  };

  const addMultiLeg = () => {
    if (fState.multiCityLegs.length >= 5) return;
    const last = fState.multiCityLegs[fState.multiCityLegs.length - 1];
    const nextOrigin = last?.destination || "";
    const nextDate = last?.departureDate || fState.departureDate;
    setFState((prev) => ({
      ...prev,
      multiCityLegs: [
        ...prev.multiCityLegs,
        {
          id: `leg-${Date.now()}`,
          origin: nextOrigin,
          destination: "",
          departureDate: nextDate,
        },
      ],
    }));
  };

  const removeMultiLeg = (legId: string) => {
    if (fState.multiCityLegs.length <= 2) return;
    setFState((prev) => ({
      ...prev,
      multiCityLegs: prev.multiCityLegs.filter((l) => l.id !== legId),
    }));
  };

  const swapBusCities = () => {
    setBState((prev) => ({
      ...prev,
      from: prev.to,
      to: prev.from,
    }));
  };

  return (
    <section className="bg-[#05203C] text-white pt-7 pb-10 sm:pt-9 sm:pb-12 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Top Row: Headline & Trust Strip */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-white">
              {activeVertical === "cabs"
                ? "Find car hire & cab deals with free cancellation"
                : activeVertical === "hotels"
                ? "Find the best hotel & stay deals worldwide"
                : activeVertical === "buses"
                ? "Book intercity AC & sleeper buses with live seat maps"
                : activeVertical === "holidays"
                ? "Curated global & domestic holiday packages"
                : "Millions of cheap flights. One simple search."}
            </h1>
            <p className="text-sm text-slate-300 mt-1.5">
              Compare airlines, split-tickets &amp; zero-fee partners globally with transparent pricing.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs text-slate-200 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 shrink-0">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />
              Zero Convenience Fee Option
            </span>
            <span className="text-white/20">|</span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
              190+ Countries Covered
            </span>
          </div>
        </div>

        {/* Clean Pill Tabs matching Skyscanner / Industry Standard */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {TABS.map((tab) => {
            const isActive = activeVertical === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectVertical(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#0062E3] text-white shadow-sm"
                    : "bg-[#112F52] text-slate-200 hover:bg-[#193C66]"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* FLIGHTS CONSOLE */}
        {activeVertical === "flights" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchFlights(fState);
            }}
            className="space-y-3.5"
          >
            {/* Trip Type Radio/Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex bg-[#112F52] p-1 rounded-xl">
                {(
                  [
                    { id: "one-way", label: "One-way" },
                    { id: "round-trip", label: "Return" },
                    { id: "multi-city", label: "Multi-city" },
                  ] as { id: TripType; label: string }[]
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFState((p) => ({ ...p, tripType: t.id }))}
                    className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      fState.tripType === t.id
                        ? "bg-white text-[#05203C]"
                        : "text-slate-200 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={fState.nonStopOnly}
                  onChange={(e) =>
                    setFState((p) => ({ ...p, nonStopOnly: e.target.checked }))
                  }
                  className="w-4 h-4 accent-[#0062E3] rounded"
                />
                <span>Direct flights only</span>
              </label>
            </div>

            {fState.tripType !== "multi-city" ? (
              /* Standard One-way / Return Segmented Bar */
              <div className="flex flex-col lg:flex-row gap-2.5 items-stretch">
                <div className="flex-1 bg-white text-[#05203C] rounded-xl shadow-lg grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                  {/* From + Swap + To */}
                  <div className="sm:col-span-6 flex items-stretch relative">
                    <AirportInput
                      label="From"
                      variant="segmented"
                      valueCode={fState.origin}
                      onChange={(a) =>
                        setFState((p) => ({ ...p, origin: a.code }))
                      }
                    />
                    <button
                      type="button"
                      onClick={swapAirports}
                      title="Swap Origin and Destination"
                      className="self-center -mx-4 z-10 w-8 h-8 rounded-full bg-white border border-slate-300 shadow-sm hover:border-[#0062E3] text-[#05203C] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                    </button>
                    <AirportInput
                      label="To"
                      variant="segmented"
                      valueCode={fState.destination}
                      onChange={(a) =>
                        setFState((p) => ({ ...p, destination: a.code }))
                      }
                    />
                  </div>

                  {/* Depart & Return */}
                  <div
                    className={`sm:col-span-4 grid ${
                      fState.tripType === "round-trip"
                        ? "grid-cols-2 divide-x divide-slate-200"
                        : "grid-cols-1"
                    }`}
                  >
                    <div className="px-4 py-3 hover:bg-slate-50">
                      <label className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Depart
                      </label>
                      <input
                        type="date"
                        value={fState.departureDate}
                        onChange={(e) =>
                          setFState((p) => ({
                            ...p,
                            departureDate: e.target.value,
                          }))
                        }
                        className="w-full mt-0.5 text-sm font-bold text-[#05203C] bg-transparent outline-none cursor-pointer"
                      />
                    </div>
                    {fState.tripType === "round-trip" && (
                      <div className="px-4 py-3 hover:bg-slate-50">
                        <label className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Return
                        </label>
                        <input
                          type="date"
                          value={fState.returnDate}
                          onChange={(e) =>
                            setFState((p) => ({
                              ...p,
                              returnDate: e.target.value,
                            }))
                          }
                          className="w-full mt-0.5 text-sm font-bold text-[#05203C] bg-transparent outline-none cursor-pointer"
                        />
                      </div>
                    )}
                  </div>

                  {/* Travelers & Cabin */}
                  <div className="sm:col-span-2 relative">
                    <button
                      type="button"
                      onClick={() => setTravelerOpen((o) => !o)}
                      className="w-full h-full text-left px-4 py-3 hover:bg-slate-50 rounded-b-xl sm:rounded-r-xl sm:rounded-bl-none cursor-pointer"
                    >
                      <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        Travelers
                      </div>
                      <div className="text-sm font-bold text-[#05203C] mt-0.5 truncate">
                        {fState.passengers}{" "}
                        {fState.passengers === 1 ? "Adult" : "Pax"} ·{" "}
                        {fState.cabinClass}
                      </div>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold text-base rounded-xl px-7 py-3.5 flex items-center justify-center gap-2 shadow-md transition-colors shrink-0 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </button>
              </div>
            ) : (
              /* MULTI-CITY ROWS (Matching Attached Screenshot 1) */
              <div className="space-y-2.5">
                {fState.multiCityLegs.map((leg, idx) => (
                  <div
                    key={leg.id}
                    className="bg-white text-[#05203C] rounded-xl shadow-md grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 relative"
                  >
                    {/* From + Swap + To */}
                    <div className="sm:col-span-8 flex flex-col sm:flex-row items-stretch relative">
                      <AirportInput
                        label="From"
                        variant="segmented"
                        valueCode={leg.origin}
                        placeholder="City or airport"
                        onChange={(a) =>
                          updateMultiLeg(leg.id, { origin: a.code })
                        }
                      />
                      <button
                        type="button"
                        onClick={() => swapMultiLeg(leg.id)}
                        title="Swap airports"
                        className="self-center sm:-mx-4 z-10 w-8 h-8 rounded-full bg-white border border-slate-300 shadow-sm hover:border-[#0062E3] text-[#05203C] flex items-center justify-center shrink-0 cursor-pointer my-1 sm:my-0"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                      </button>
                      <AirportInput
                        label="To"
                        variant="segmented"
                        valueCode={leg.destination}
                        placeholder="City or airport"
                        onChange={(a) =>
                          updateMultiLeg(leg.id, { destination: a.code })
                        }
                      />
                    </div>

                    {/* Depart Date + Optional Remove */}
                    <div className="sm:col-span-4 flex items-center justify-between px-4 py-3 hover:bg-slate-50 rounded-b-xl sm:rounded-r-xl sm:rounded-bl-none">
                      <div className="flex-1">
                        <label className="text-[11px] font-bold text-slate-500 block">
                          Depart
                        </label>
                        <input
                          type="date"
                          value={leg.departureDate}
                          onChange={(e) =>
                            updateMultiLeg(leg.id, {
                              departureDate: e.target.value,
                            })
                          }
                          className="w-full mt-0.5 text-sm font-bold text-[#05203C] bg-transparent outline-none cursor-pointer"
                        />
                      </div>
                      {idx >= 2 && (
                        <button
                          type="button"
                          onClick={() => removeMultiLeg(leg.id)}
                          className="ml-2 p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-slate-100 cursor-pointer"
                          title="Remove flight"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {/* Multi-City Bottom Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {fState.multiCityLegs.length < 5 && (
                      <button
                        type="button"
                        onClick={addMultiLeg}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#112F52] hover:bg-[#193C66] text-white text-xs sm:text-sm font-bold border border-white/15 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add another flight
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setTravelerOpen((o) => !o)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#05203C] text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-[#0062E3]" />
                      <span>
                        {fState.passengers}{" "}
                        {fState.passengers === 1 ? "Adult" : "Travelers"} ·{" "}
                        {fState.cabinClass}
                      </span>
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold text-sm sm:text-base rounded-xl px-7 py-3 flex items-center gap-2 shadow-md cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>Search flights</span>
                  </button>
                </div>
              </div>
            )}

            {/* Shared Travelers Popover */}
            {travelerOpen && (
              <div className="relative">
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setTravelerOpen(false)}
                />
                <div className="absolute right-0 top-0 w-72 bg-white text-[#05203C] rounded-2xl shadow-2xl border border-slate-200 p-4 z-50 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold">Passengers</div>
                      <div className="text-xs text-slate-500">
                        Adults &amp; Children (2+ yrs)
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setFState((p) => ({
                            ...p,
                            passengers: Math.max(1, p.passengers - 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg border border-slate-200 font-bold hover:bg-slate-50 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold">
                        {fState.passengers}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFState((p) => ({
                            ...p,
                            passengers: Math.min(9, p.passengers + 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg border border-slate-200 font-bold hover:bg-slate-50 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Cabin Class
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          "Economy",
                          "Premium Economy",
                          "Business",
                          "First",
                        ] as CabinClass[]
                      ).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() =>
                            setFState((p) => ({ ...p, cabinClass: c }))
                          }
                          className={`px-2.5 py-2 rounded-lg text-xs font-bold border text-left cursor-pointer ${
                            fState.cabinClass === c
                              ? "bg-blue-50 border-[#0062E3] text-[#0062E3]"
                              : "border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTravelerOpen(false)}
                    className="w-full py-2 rounded-xl bg-[#05203C] text-white text-xs font-bold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}

            {/* Special Fares & Quick Global Hubs */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-300">
                  Fare type:
                </span>
                {(
                  [
                    { id: "Regular", hint: "" },
                    { id: "Student", hint: "8% Off" },
                    { id: "Armed Forces", hint: "10% Off" },
                    { id: "Senior Citizen", hint: "7% Off" },
                  ] as { id: SpecialFareType; hint: string }[]
                ).map((sf) => (
                  <button
                    key={sf.id}
                    type="button"
                    onClick={() =>
                      setFState((p) => ({ ...p, specialFare: sf.id }))
                    }
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      fState.specialFare === sf.id
                        ? "bg-white text-[#05203C] border-white"
                        : "bg-white/10 border-white/15 text-slate-200 hover:bg-white/15"
                    }`}
                  >
                    {sf.id}
                    {sf.hint && (
                      <span className="ml-1 text-[10px] font-bold text-[#34D399]">
                        {sf.hint}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-300">
                <span>Quick:</span>
                {[
                  { from: "HYD", to: "DXB" },
                  { from: "DEL", to: "LHR" },
                  { from: "BLR", to: "SIN" },
                  { from: "DEL", to: "JFK" },
                ].map((rt) => {
                  const fc =
                    GLOBAL_AIRPORTS.find((a) => a.code === rt.from)?.code || rt.from;
                  const tc =
                    GLOBAL_AIRPORTS.find((a) => a.code === rt.to)?.code || rt.to;
                  return (
                    <button
                      key={`${rt.from}-${rt.to}`}
                      type="button"
                      onClick={() => {
                        const updated: FlightSearchQuery = {
                          ...fState,
                          tripType: "one-way",
                          origin: rt.from,
                          destination: rt.to,
                        };
                        setFState(updated);
                        onSearchFlights(updated);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-mono font-bold text-white cursor-pointer"
                    >
                      {fc}→{tc}
                    </button>
                  );
                })}
              </div>
            </div>
          </form>
        )}

        {/* HOTELS CONSOLE */}
        {activeVertical === "hotels" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchHotels(hState);
            }}
            className="space-y-3.5"
          >
            <div className="flex flex-col lg:flex-row gap-2.5">
              <div className="flex-1 bg-white text-[#05203C] rounded-xl shadow-lg grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                <div className="md:col-span-4 px-4 py-3">
                  <label className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    Destination or Hotel
                  </label>
                  <input
                    type="text"
                    value={hState.city}
                    onChange={(e) =>
                      setHState((p) => ({ ...p, city: e.target.value }))
                    }
                    placeholder="Dubai, London, Hyderabad, Bali..."
                    className="w-full mt-0.5 text-sm sm:text-base font-bold text-[#05203C] bg-transparent outline-none"
                  />
                </div>
                <div className="md:col-span-4 grid grid-cols-2 divide-x divide-slate-200">
                  <div className="px-4 py-3">
                    <label className="text-[11px] font-bold text-slate-500 block">
                      Check-in
                    </label>
                    <input
                      type="date"
                      value={hState.checkIn}
                      onChange={(e) =>
                        setHState((p) => ({ ...p, checkIn: e.target.value }))
                      }
                      className="w-full mt-0.5 text-sm font-bold bg-transparent outline-none"
                    />
                  </div>
                  <div className="px-4 py-3">
                    <label className="text-[11px] font-bold text-slate-500 block">
                      Check-out
                    </label>
                    <input
                      type="date"
                      value={hState.checkOut}
                      onChange={(e) =>
                        setHState((p) => ({ ...p, checkOut: e.target.value }))
                      }
                      className="w-full mt-0.5 text-sm font-bold bg-transparent outline-none"
                    />
                  </div>
                </div>
                <div className="md:col-span-4 grid grid-cols-2 divide-x divide-slate-200">
                  <div className="px-4 py-3">
                    <label className="text-[11px] font-bold text-slate-500 block">
                      Rooms
                    </label>
                    <select
                      value={hState.rooms}
                      onChange={(e) =>
                        setHState((p) => ({ ...p, rooms: Number(e.target.value) }))
                      }
                      className="w-full mt-0.5 text-sm font-bold bg-transparent outline-none"
                    >
                      {[1, 2, 3, 4].map((r) => (
                        <option key={r} value={r}>
                          {r} {r === 1 ? "Room" : "Rooms"}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="px-4 py-3">
                    <label className="text-[11px] font-bold text-slate-500 block">
                      Guests
                    </label>
                    <select
                      value={hState.guests}
                      onChange={(e) =>
                        setHState((p) => ({ ...p, guests: Number(e.target.value) }))
                      }
                      className="w-full mt-0.5 text-sm font-bold bg-transparent outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6].map((g) => (
                        <option key={g} value={g}>
                          {g} {g === 1 ? "Guest" : "Guests"}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold rounded-xl px-7 py-3.5 flex items-center justify-center gap-2 shadow-md cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>Search hotels</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-300 font-semibold mr-1">Popular cities:</span>
              {POPULAR_HOTEL_CITIES.slice(0, 7).map((item) => (
                <button
                  key={item.city}
                  type="button"
                  onClick={() => {
                    const next = { ...hState, city: item.city };
                    setHState(next);
                    onSearchHotels(next);
                  }}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 font-semibold text-white cursor-pointer"
                >
                  {item.city}
                </button>
              ))}
            </div>
          </form>
        )}

        {/* CABS / CAR HIRE CONSOLE (Matching Attached Screenshot 2) */}
        {activeVertical === "cabs" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchCabs(cState);
            }}
            className="space-y-3.5"
          >
            <div className="inline-flex bg-[#112F52] p-1 rounded-xl">
              {(
                [
                  { id: "hire", label: "Hire a car" },
                  { id: "airport", label: "Airport Transfer" },
                  { id: "outstation", label: "Outstation Cab" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setCState((p) => ({ ...p, tripMode: m.id }))}
                  className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    cState.tripMode === m.id
                      ? "bg-[#0062E3] text-white"
                      : "text-slate-200 hover:text-white"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col lg:flex-row gap-2.5 items-stretch">
              <div className="flex-1 bg-white text-[#05203C] rounded-xl shadow-lg grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                <div className="md:col-span-4 px-4 py-3">
                  <label className="text-[11px] font-bold text-slate-500 block">
                    Pick-up location
                  </label>
                  <input
                    type="text"
                    value={cState.from}
                    onChange={(e) =>
                      setCState((p) => ({ ...p, from: e.target.value }))
                    }
                    placeholder="City, airport or station"
                    className="w-full mt-0.5 text-sm font-bold bg-transparent outline-none"
                  />
                </div>

                <div className="md:col-span-2 px-4 py-3">
                  <label className="text-[11px] font-bold text-slate-500 block">
                    Pick-up date
                  </label>
                  <input
                    type="date"
                    value={cState.pickupDate}
                    onChange={(e) =>
                      setCState((p) => ({ ...p, pickupDate: e.target.value }))
                    }
                    className="w-full mt-0.5 text-sm font-bold bg-transparent outline-none"
                  />
                </div>

                <div className="md:col-span-2 px-4 py-3">
                  <label className="text-[11px] font-bold text-slate-500 block">
                    Time
                  </label>
                  <input
                    type="time"
                    value={cState.pickupTime}
                    onChange={(e) =>
                      setCState((p) => ({ ...p, pickupTime: e.target.value }))
                    }
                    className="w-full mt-0.5 text-sm font-bold bg-transparent outline-none"
                  />
                </div>

                {cState.tripMode === "hire" && !cState.differentDropoff ? (
                  <>
                    <div className="md:col-span-2 px-4 py-3">
                      <label className="text-[11px] font-bold text-slate-500 block">
                        Drop-off date
                      </label>
                      <input
                        type="date"
                        value={cState.dropoffDate}
                        onChange={(e) =>
                          setCState((p) => ({
                            ...p,
                            dropoffDate: e.target.value,
                          }))
                        }
                        className="w-full mt-0.5 text-sm font-bold bg-transparent outline-none"
                      />
                    </div>
                    <div className="md:col-span-2 px-4 py-3">
                      <label className="text-[11px] font-bold text-slate-500 block">
                        Time
                      </label>
                      <input
                        type="time"
                        value={cState.dropoffTime}
                        onChange={(e) =>
                          setCState((p) => ({
                            ...p,
                            dropoffTime: e.target.value,
                          }))
                        }
                        className="w-full mt-0.5 text-sm font-bold bg-transparent outline-none"
                      />
                    </div>
                  </>
                ) : (
                  <div className="md:col-span-4 px-4 py-3">
                    <label className="text-[11px] font-bold text-slate-500 block">
                      Drop-off location
                    </label>
                    <input
                      type="text"
                      value={cState.to}
                      onChange={(e) =>
                        setCState((p) => ({ ...p, to: e.target.value }))
                      }
                      placeholder="Drop-off city, hotel or airport"
                      className="w-full mt-0.5 text-sm font-bold bg-transparent outline-none"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold rounded-xl px-8 py-3.5 shadow-md cursor-pointer shrink-0"
              >
                Search
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-slate-200">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cState.driverAged25To70}
                  onChange={(e) =>
                    setCState((p) => ({
                      ...p,
                      driverAged25To70: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-[#0062E3] rounded"
                />
                <span>Driver aged between 25 - 70</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cState.differentDropoff}
                  onChange={(e) =>
                    setCState((p) => ({
                      ...p,
                      differentDropoff: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-[#0062E3] rounded"
                />
                <span>Return car to a different location</span>
              </label>
            </div>
          </form>
        )}

        {/* BUSES CONSOLE */}
        {activeVertical === "buses" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchBuses(bState);
            }}
            className="space-y-3.5"
          >
            <div className="flex flex-col lg:flex-row gap-2.5 items-stretch">
              <div className="flex-1 bg-white text-[#05203C] rounded-xl shadow-lg grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                <div className="md:col-span-8 flex flex-col sm:flex-row items-stretch relative">
                  <div className="flex-1 px-4 py-3">
                    <label className="text-[11px] font-bold text-slate-500 block">
                      From City
                    </label>
                    <input
                      type="text"
                      value={bState.from}
                      onChange={(e) =>
                        setBState((p) => ({ ...p, from: e.target.value }))
                      }
                      list="bus-cities"
                      className="w-full mt-0.5 text-sm sm:text-base font-bold bg-transparent outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={swapBusCities}
                    className="self-center sm:-mx-4 z-10 w-8 h-8 rounded-full bg-white border border-slate-300 shadow-sm hover:border-[#0062E3] flex items-center justify-center shrink-0 cursor-pointer my-1 sm:my-0"
                    title="Swap cities"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex-1 px-4 py-3 sm:pl-6">
                    <label className="text-[11px] font-bold text-slate-500 block">
                      To City
                    </label>
                    <input
                      type="text"
                      value={bState.to}
                      onChange={(e) =>
                        setBState((p) => ({ ...p, to: e.target.value }))
                      }
                      list="bus-cities"
                      className="w-full mt-0.5 text-sm sm:text-base font-bold bg-transparent outline-none"
                    />
                  </div>
                  <datalist id="bus-cities">
                    {POPULAR_BUS_CITIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div className="md:col-span-4 px-4 py-3">
                  <label className="text-[11px] font-bold text-slate-500 block">
                    Date of Journey
                  </label>
                  <input
                    type="date"
                    value={bState.travelDate}
                    onChange={(e) =>
                      setBState((p) => ({ ...p, travelDate: e.target.value }))
                    }
                    className="w-full mt-0.5 text-sm font-bold bg-transparent outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold rounded-xl px-7 py-3.5 flex items-center justify-center gap-2 shadow-md cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>Search buses</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-300 font-semibold">Popular routes:</span>
              {[
                ["New Delhi", "Jaipur"],
                ["Hyderabad", "Bengaluru"],
                ["Mumbai", "Pune"],
                ["Bengaluru", "Goa"],
              ].map(([f, t]) => (
                <button
                  key={`${f}-${t}`}
                  type="button"
                  onClick={() => {
                    const next = { ...bState, from: f, to: t };
                    setBState(next);
                    onSearchBuses(next);
                  }}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 font-semibold text-white cursor-pointer"
                >
                  {f} → {t}
                </button>
              ))}
            </div>
          </form>
        )}

        {/* HOLIDAYS CONSOLE */}
        {activeVertical === "holidays" && (
          <div className="bg-white text-[#05203C] rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
            <div>
              <h2 className="text-lg font-extrabold">
                Domestic &amp; International Holiday Packages
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Click any holiday card below to view the day-by-day itinerary and fill your trip inquiry form.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {["All", "International", "Domestic"].map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => onFilterHolidays(reg, "All")}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-blue-50 hover:text-[#0062E3] text-slate-700 cursor-pointer"
                  >
                    {reg} Packages
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCustomHolidayForm}
              className="bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold text-sm rounded-xl px-5 py-3 shadow-sm shrink-0 cursor-pointer"
            >
              Request Custom Quote
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
