"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Briefcase,
  Check,
  Clock,
  Filter,
  Flame,
  Leaf,
  Luggage,
  Plane,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  User,
  Utensils,
  X,
} from "lucide-react";
import PaymentGatewayStep, { type PaymentReceipt } from "./PaymentGatewayStep";
import { formatDuration, formatMoney } from "@/lib/currency";
import type {
  Airport,
  CurrencyCode,
  DailyFarePoint,
  FlightFareOption,
  FlightItinerary,
} from "@/lib/types";

export interface SavedTripItem {
  id: string;
  type: "flight" | "hotel" | "cab" | "bus";
  title: string;
  subtitle: string;
  priceINR: number;
  refCode: string;
  bookedAt: string;
}

interface FlightsResultsProps {
  origin: Airport;
  destination: Airport;
  selectedDate: string;
  passengers: number;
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
  currency: CurrencyCode;
  loading: boolean;
  initialNonStopOnly: boolean;
  onSelectDate: (isoDate: string) => void;
  onCreateAlert: (routeLabel: string, targetINR: number) => void;
  onBookFlight: (item: SavedTripItem) => void;
}

type SortKey = "cheapest" | "smart" | "fastest" | "early";
type FlightBookingStep = "fare" | "traveler" | "payment" | "confirmed";

function createFlightTripId() {
  return `trip-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
}

export default function FlightsResults({
  origin,
  destination,
  selectedDate,
  passengers,
  itineraries,
  calendar,
  fareRadarSummary,
  multiCityLegs,
  dataSource,
  currency,
  loading,
  initialNonStopOnly,
  onSelectDate,
  onCreateAlert,
  onBookFlight,
}: FlightsResultsProps) {
  const [sortBy, setSortBy] = useState<SortKey>("cheapest");
  const [stopFilter, setStopFilter] = useState<number[]>(
    initialNonStopOnly ? [0] : []
  );
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [depSlot, setDepSlot] = useState<string[]>([]);
  const [refundableOnly, setRefundableOnly] = useState(false);
  const [splitOnly, setSplitOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<FlightItinerary | null>(
    null
  );
  const [selectedFareOpt, setSelectedFareOpt] =
    useState<FlightFareOption | null>(null);
  const [bookingStep, setBookingStep] = useState<FlightBookingStep>("fare");
  const [paxTitle, setPaxTitle] = useState("Mr");
  const [paxFullName, setPaxFullName] = useState("");
  const [paxEmail, setPaxEmail] = useState("");
  const [paxPhone, setPaxPhone] = useState("");
  const [paxPassport, setPaxPassport] = useState("");
  const [addTravelProtection, setAddTravelProtection] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState<PaymentReceipt | null>(null);

  const maxFareInSet = useMemo(() => {
    if (!itineraries.length) return 100000;
    return Math.max(...itineraries.map((i) => i.lowestFareINR));
  }, [itineraries]);

  const [maxPriceLimit, setMaxPriceLimit] = useState<number | null>(null);

  const uniqueAirlines = useMemo(() => {
    const map = new Map<string, { code: string; name: string; minINR: number }>();
    for (const it of itineraries) {
      const first = it.legs[0];
      const existing = map.get(first.airlineCode);
      if (!existing || it.lowestFareINR < existing.minINR) {
        map.set(first.airlineCode, {
          code: first.airlineCode,
          name: first.airlineName,
          minINR: it.lowestFareINR,
        });
      }
    }
    return Array.from(map.values());
  }, [itineraries]);

  const filtered = useMemo(() => {
    const list = itineraries.filter((it) => {
      if (stopFilter.length > 0 && !stopFilter.includes(it.stops)) return false;
      if (
        selectedAirlines.length > 0 &&
        !selectedAirlines.includes(it.legs[0].airlineCode)
      )
        return false;
      if (refundableOnly && !it.refundable) return false;
      if (splitOnly && !it.isSplitTicket) return false;
      if (maxPriceLimit !== null && it.lowestFareINR > maxPriceLimit)
        return false;
      if (depSlot.length > 0) {
        const hr = Number(it.departureTime.split(":")[0]);
        const slot =
          hr >= 5 && hr < 12
            ? "morning"
            : hr >= 12 && hr < 18
            ? "afternoon"
            : hr >= 18 && hr < 23
            ? "evening"
            : "night";
        if (!depSlot.includes(slot)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === "cheapest") return a.lowestFareINR - b.lowestFareINR;
      if (sortBy === "fastest") return a.totalDurationMins - b.totalDurationMins;
      if (sortBy === "smart") return b.smartScore - a.smartScore;
      return a.departureTime.localeCompare(b.departureTime);
    });

    return list;
  }, [
    itineraries,
    stopFilter,
    selectedAirlines,
    refundableOnly,
    splitOnly,
    maxPriceLimit,
    depSlot,
    sortBy,
  ]);

  const toggleArr = <T,>(arr: T[], val: T, setter: (v: T[]) => void) => {
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  };

  const resetAllFilters = () => {
    setStopFilter([]);
    setSelectedAirlines([]);
    setDepSlot([]);
    setRefundableOnly(false);
    setSplitOnly(false);
    setMaxPriceLimit(null);
  };

  const filtersPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#05203C] flex items-center gap-1.5">
          <SlidersHorizontal className="w-4 h-4 text-[#0062E3]" />
          Filter Fares
        </h3>
        <button
          type="button"
          onClick={resetAllFilters}
          className="text-xs font-bold text-[#0062E3] hover:underline cursor-pointer"
        >
          Reset all
        </button>
      </div>

      {/* Stops */}
      <div className="border-t border-slate-100 pt-4">
        <div className="text-xs font-bold text-slate-500 uppercase mb-2.5">
          Stops
        </div>
        <div className="space-y-2">
          {[
            { val: 0, label: "Non-Stop" },
            { val: 1, label: "1 Stop" },
            { val: 2, label: "2+ Stops" },
          ].map((s) => (
            <label
              key={s.val}
              className="flex items-center justify-between text-sm font-medium text-slate-700 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={stopFilter.includes(s.val)}
                  onChange={() => toggleArr(stopFilter, s.val, setStopFilter)}
                  className="w-4 h-4 accent-[#0062E3] rounded"
                />
                {s.label}
              </span>
              <span className="text-xs text-slate-400">
                {itineraries.filter((i) => i.stops === s.val).length}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* FareRadar Smart Toggles */}
      <div className="border-t border-slate-100 pt-4">
        <div className="text-xs font-bold text-slate-500 uppercase mb-2.5">
          Fare Options
        </div>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={splitOnly}
              onChange={(e) => setSplitOnly(e.target.checked)}
              className="w-4 h-4 accent-[#0062E3] rounded"
            />
            <span>Split-Ticket Savers only</span>
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={refundableOnly}
              onChange={(e) => setRefundableOnly(e.target.checked)}
              className="w-4 h-4 accent-[#0062E3] rounded"
            />
            <span>Refundable fares only</span>
          </label>
        </div>
      </div>

      {/* Max Price Slider */}
      <div className="border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase mb-2">
          <span>Max Price</span>
          <span className="font-mono text-[#05203C]">
            {formatMoney(maxPriceLimit ?? maxFareInSet, currency)}
          </span>
        </div>
        <input
          type="range"
          min={Math.min(...itineraries.map((i) => i.lowestFareINR), 1000)}
          max={maxFareInSet}
          step={100}
          value={maxPriceLimit ?? maxFareInSet}
          onChange={(e) => setMaxPriceLimit(Number(e.target.value))}
          className="w-full accent-[#0062E3] cursor-pointer"
        />
      </div>

      {/* Departure Time */}
      <div className="border-t border-slate-100 pt-4">
        <div className="text-xs font-bold text-slate-500 uppercase mb-2.5">
          Departure Window
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: "morning", label: "Morning", time: "05–12" },
            { id: "afternoon", label: "Afternoon", time: "12–18" },
            { id: "evening", label: "Evening", time: "18–23" },
            { id: "night", label: "Night", time: "23–05" },
          ].map((slot) => {
            const active = depSlot.includes(slot.id);
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => toggleArr(depSlot, slot.id, setDepSlot)}
                className={`p-2 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-50 border-[#0062E3] text-[#0062E3] font-bold"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <div className="font-bold">{slot.label}</div>
                <div className="text-[10px] opacity-75">{slot.time}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Airlines */}
      <div className="border-t border-slate-100 pt-4">
        <div className="text-xs font-bold text-slate-500 uppercase mb-2.5">
          Airlines
        </div>
        <div className="space-y-2">
          {uniqueAirlines.map((al) => (
            <label
              key={al.code}
              className="flex items-center justify-between text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <input
                  type="checkbox"
                  checked={selectedAirlines.includes(al.code)}
                  onChange={() =>
                    toggleArr(selectedAirlines, al.code, setSelectedAirlines)
                  }
                  className="w-4 h-4 accent-[#0062E3] rounded"
                />
                <span className="truncate">{al.name}</span>
              </span>
              <span className="font-mono text-xs text-slate-500 shrink-0 ml-2">
                {formatMoney(al.minINR, currency)}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Multi-City Summary Strip when active */}
      {multiCityLegs && multiCityLegs.length > 1 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
            Multi-City Itinerary Breakdown ({multiCityLegs.length} Flights)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {multiCityLegs.map((ml) => (
              <div
                key={ml.legIndex}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
              >
                <div>
                  <div className="text-[11px] font-bold text-[#0062E3]">
                    Flight {ml.legIndex + 1}
                  </div>
                  <div className="font-extrabold text-sm text-[#05203C]">
                    {ml.origin.city} ({ml.origin.code}) → {ml.destination.city} ({ml.destination.code})
                  </div>
                </div>
                <div className="font-mono text-sm font-extrabold text-[#0C8346]">
                  {formatMoney(ml.itineraries[0]?.lowestFareINR || 0, currency)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FareRadar Comparison Banner */}
      <div className="bg-[#05203C] text-white rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0062E3] flex items-center justify-center shrink-0">
            <TrendingDown className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold">
                {multiCityLegs && multiCityLegs.length > 1
                  ? `Multi-City Combined Trip (${multiCityLegs.length} legs)`
                  : `${origin.city} (${origin.code}) → ${destination.city} (${destination.code})`}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0C8346] text-white">
                Lowest: {formatMoney(fareRadarSummary.cheapestINR, currency)}
              </span>
              {dataSource && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 text-slate-200">
                  {dataSource}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Save up to{" "}
              <span className="font-bold text-[#60A5FA]">
                {formatMoney(fareRadarSummary.maxSavingsINR, currency)}
              </span>{" "}
              vs. average OTA prices ({formatMoney(fareRadarSummary.avgCompetitorINR, currency)} on Skyscanner / Ixigo / MMT) with ₹0 convenience fee.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onCreateAlert(
              `${origin.code} → ${destination.code}`,
              Math.round(fareRadarSummary.cheapestINR * 0.92)
            )
          }
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4 text-[#60A5FA]" />
          <span>Get Price Alerts</span>
        </button>
      </div>

      {/* Interactive 11-Day Fare Calendar Strip */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#0062E3]" />
            Flexible Date Fare Calendar
          </div>
          <span className="text-[11px] font-semibold text-[#0C8346]">
            Green = Cheapest Days
          </span>
        </div>
        <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar pb-1">
          {calendar.map((pt) => {
            const active = pt.date === selectedDate;
            return (
              <button
                key={pt.date}
                type="button"
                onClick={() => onSelectDate(pt.date)}
                className={`min-w-[92px] flex-1 rounded-xl px-3 py-2 border text-center transition-all cursor-pointer ${
                  active
                    ? "bg-[#05203C] text-white border-[#05203C] shadow-sm"
                    : pt.isCheapest
                    ? "bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0062E3]"
                }`}
              >
                <div className="text-[10px] font-semibold opacity-75">
                  {pt.dayShort} · {pt.label}
                </div>
                <div
                  className={`font-mono text-xs sm:text-sm font-extrabold mt-0.5 tabular-nums ${
                    active
                      ? "text-[#60A5FA]"
                      : pt.isCheapest
                      ? "text-[#0C8346]"
                      : "text-[#05203C]"
                  }`}
                >
                  {formatMoney(pt.lowestFareINR, currency)}
                </div>
                {pt.isCheapest && !active && (
                  <div className="text-[9px] font-extrabold uppercase text-[#0C8346] mt-0.5">
                    Lowest
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Grid: Sidebar Filters + Flight Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm sticky top-20">
          {filtersPanel}
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9 space-y-4">
          {/* Sort Bar + Mobile Filter Trigger */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: "cheapest", label: "Cheapest First" },
                  { id: "smart", label: "Best Value" },
                  { id: "fastest", label: "Fastest" },
                  { id: "early", label: "Earliest Departure" },
                ] as { id: SortKey; label: string }[]
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSortBy(s.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    sortBy === s.id
                      ? "bg-[#0062E3] text-white"
                      : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
                {filtered.length} itineraries · {passengers}{" "}
                {passengers === 1 ? "pax" : "pax"}
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-[#0b1f3a] cursor-pointer"
              >
                <Filter className="w-3.5 h-3.5 text-[#0d9488]" />
                Filters
              </button>
            </div>
          </div>

          {/* Flight Cards */}
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse space-y-4"
                >
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-8 bg-slate-100 rounded w-full" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <Plane className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-lg font-extrabold text-[#0b1f3a]">
                No flights match your active filters
              </h3>
              <p className="text-sm text-slate-500">
                Try clearing some airline or stop filters to view all global fares.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-4 py-2 rounded-xl bg-[#0d9488] text-white text-sm font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filtered.map((flight) => {
                const primaryLeg = flight.legs[0];
                const lastLeg = flight.legs[flight.legs.length - 1];
                const savings = flight.marketAvgINR - flight.lowestFareINR;

                return (
                  <article
                    key={flight.id}
                    className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#0d9488]/60 hover:shadow-lg transition-all p-4 sm:p-5"
                  >
                    {/* Top Badges Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {flight.badges.map((badge) => (
                          <span
                            key={badge}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              badge === "Cheapest Fare"
                                ? "bg-emerald-100 text-emerald-800"
                                : badge === "FareRadar Split-Save"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-teal-50 text-[#0d9488]"
                            }`}
                          >
                            {badge === "Cheapest Fare" && (
                              <Flame className="w-3 h-3" />
                            )}
                            {badge}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Leaf className="w-3 h-3 text-emerald-600" />
                          {flight.co2Kg} kg CO₂
                        </span>
                        <span className="font-bold text-[#0b1f3a]">
                          Smart Score {flight.smartScore}/100
                        </span>
                      </div>
                    </div>

                    {/* Main Flight Row */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      {/* Airline Info */}
                      <div className="md:col-span-3 flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#0b1f3a] text-white font-mono font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">
                          {primaryLeg.airlineCode}
                        </div>
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm text-[#0b1f3a] truncate">
                            {primaryLeg.airlineName}
                          </div>
                          <div className="text-xs text-slate-500 font-mono truncate">
                            {flight.legs.map((l) => l.flightNumber).join(" · ")}
                          </div>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="md:col-span-5 flex items-center justify-between gap-3">
                        <div className="text-left">
                          <div className="font-mono text-lg sm:text-xl font-extrabold text-[#0b1f3a] tabular-nums">
                            {flight.departureTime}
                          </div>
                          <div className="text-xs font-bold text-slate-600">
                            {primaryLeg.origin} · {primaryLeg.originCity}
                          </div>
                        </div>

                        <div className="flex-1 px-2 text-center">
                          <div className="text-[11px] font-semibold text-slate-500 flex items-center justify-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDuration(flight.totalDurationMins)}
                          </div>
                          <div className="relative my-1.5 flex items-center">
                            <div className="h-[2px] w-full bg-slate-200 rounded-full" />
                            <div className="absolute inset-x-0 flex justify-center gap-4">
                              {Array.from({ length: flight.stops }).map((_, idx) => (
                                <span
                                  key={idx}
                                  className="w-2.5 h-2.5 rounded-full bg-[#ff5a36] border-2 border-white shadow"
                                />
                              ))}
                            </div>
                          </div>
                          <div className="text-[11px] font-bold text-[#0d9488]">
                            {flight.stops === 0
                              ? "Non-stop"
                              : `${flight.stops} Stop · via ${flight.legs[0].layoverAirport || "Hub"}`}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="font-mono text-lg sm:text-xl font-extrabold text-[#0b1f3a] tabular-nums">
                            {flight.arrivalTime}
                            {flight.arrivalDayOffset > 0 && (
                              <span className="text-[11px] text-[#ff5a36] ml-0.5">
                                +{flight.arrivalDayOffset}d
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-bold text-slate-600">
                            {lastLeg.destination} · {lastLeg.destinationCity}
                          </div>
                        </div>
                      </div>

                      {/* Price & Competitor Edge */}
                      <div className="md:col-span-4 flex sm:flex-row md:flex-col lg:flex-row items-center justify-between md:items-end lg:items-center gap-3 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-4">
                        <div className="text-left md:text-right lg:text-left">
                          <div className="text-[11px] text-slate-400 line-through font-mono">
                            {formatMoney(flight.marketAvgINR, currency)} avg
                          </div>
                          <div className="font-mono text-2xl font-extrabold text-[#0b1f3a] tabular-nums">
                            {formatMoney(flight.lowestFareINR, currency)}
                          </div>
                          {savings > 0 && (
                            <div className="text-[11px] font-bold text-emerald-700">
                              Save {formatMoney(savings, currency)} vs OTAs
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFlight(flight);
                            setSelectedFareOpt(flight.fareOptions[0]);
                            setBookingStep("fare");
                            setPaymentReceipt(null);
                          }}
                          className="bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-sm whitespace-nowrap transition-colors cursor-pointer"
                        >
                          Select · Compare
                        </button>
                      </div>
                    </div>

                    {/* Bottom Meta Strip */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Luggage className="w-3.5 h-3.5 text-slate-400" />
                          Check-in: {flight.baggageAllowance}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Utensils className="w-3.5 h-3.5 text-slate-400" />
                          {flight.freeMeal ? "Meal Included" : "Buy on Board"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                          {flight.refundable ? "Partially Refundable" : "Saver Non-Refundable"}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        Ixigo ~{formatMoney(flight.competitorPrices.ixigoINR, currency)} · Skyscanner ~
                        {formatMoney(flight.competitorPrices.skyscannerINR, currency)}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Sheet Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="font-extrabold text-base">Filter Flights</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-full bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {filtersPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-5 w-full py-3 rounded-xl bg-[#0d9488] text-white font-bold"
            >
              Show {filtered.length} Flights
            </button>
          </div>
        </div>
      )}

      {/* Multi-Step Flight Review, Traveler Info & Payment Gateway Modal */}
      {selectedFlight && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl border border-slate-200">
            <div className="sticky top-0 z-10 bg-[#05203C] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold">
                  {selectedFlight.legs[0].origin} →{" "}
                  {selectedFlight.legs[selectedFlight.legs.length - 1].destination}{" "}
                  · Flight Checkout
                </h3>
                <p className="text-xs text-slate-300">
                  {selectedFlight.legs[0].airlineName} ·{" "}
                  {formatDuration(selectedFlight.totalDurationMins)} ·{" "}
                  {selectedFlight.stops === 0
                    ? "Non-stop"
                    : `${selectedFlight.stops} Stop`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFlight(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {bookingStep !== "confirmed" && (
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 grid grid-cols-3 gap-2 text-xs font-bold">
                <div className={bookingStep === "fare" ? "text-[#0062E3]" : "text-slate-500"}>
                  1. Select Fare Option
                </div>
                <div className={bookingStep === "traveler" ? "text-[#0062E3]" : "text-slate-500"}>
                  2. Traveler Details
                </div>
                <div className={bookingStep === "payment" ? "text-[#0062E3]" : "text-slate-500"}>
                  3. Payment Gateway
                </div>
              </div>
            )}

            <div className="p-6 space-y-5">
              {bookingStep === "fare" && (
                <>
                  {/* Flight Legs Breakdown */}
                  <div className="bg-slate-50 rounded-2xl p-4 space-y-3 border border-slate-200/80">
                    {selectedFlight.legs.map((leg, i) => (
                      <div key={leg.flightNumber + i} className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <div className="font-bold text-[#05203C]">
                            {leg.airlineName} ({leg.flightNumber}) · {leg.aircraft}
                          </div>
                          <div className="text-xs font-mono text-slate-500">
                            {formatDuration(leg.durationMins)}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span>
                            <strong className="text-sm text-[#05203C] font-mono">
                              {leg.departureTime}
                            </strong>{" "}
                            {leg.originCity} ({leg.origin})
                          </span>
                          <span>→</span>
                          <span>
                            <strong className="text-sm text-[#05203C] font-mono">
                              {leg.arrivalTime}
                            </strong>{" "}
                            {leg.destinationCity} ({leg.destination})
                          </span>
                        </div>
                        {leg.layoverMins && (
                          <div className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/70 rounded-lg px-3 py-1.5">
                            Layover at {leg.layoverAirport} ·{" "}
                            {formatDuration(leg.layoverMins)}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Provider Fare Cards */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Choose Booking Option (Live Price Comparison)
                    </div>
                    {selectedFlight.fareOptions.map((opt) => {
                      const active = selectedFareOpt?.id === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedFareOpt(opt)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                            active
                              ? "border-[#0062E3] bg-blue-50/50 ring-2 ring-[#0062E3]/20"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-[#05203C]">
                                  {opt.provider}
                                </span>
                                {opt.tag && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-[#0C8346]">
                                    {opt.tag}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                {opt.fareName} · Check-in {opt.checkInBaggage} · Cabin{" "}
                                {opt.cabinBaggage} ·{" "}
                                {opt.convenienceFeeINR === 0
                                  ? "₹0 Convenience Fee"
                                  : `Fee ${formatMoney(opt.convenienceFeeINR, currency)}`}
                              </div>
                            </div>

                            <div className="text-right">
                              <div className="font-mono text-lg font-extrabold text-[#05203C]">
                                {formatMoney(opt.totalINR, currency)}
                              </div>
                              {opt.promoCode && (
                                <div className="text-[10px] font-bold text-[#0062E3]">
                                  Promo {opt.promoCode} eligible
                                </div>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <div className="text-xs text-slate-500">
                      Skyscanner est:{" "}
                      <span className="line-through">
                        {formatMoney(selectedFlight.competitorPrices.skyscannerINR, currency)}
                      </span>{" "}
                      · Ixigo est:{" "}
                      <span className="line-through">
                        {formatMoney(selectedFlight.competitorPrices.ixigoINR, currency)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBookingStep("traveler")}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Continue to Traveler Info</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}

              {bookingStep === "traveler" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setBookingStep("payment");
                  }}
                  className="space-y-4"
                >
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-[#0062E3]" />
                    Passenger Information ({passengers} {passengers === 1 ? "Adult" : "Travelers"})
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-3">
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Title *
                      </label>
                      <select
                        value={paxTitle}
                        onChange={(e) => setPaxTitle(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      >
                        <option>Mr</option>
                        <option>Ms</option>
                        <option>Mrs</option>
                      </select>
                    </div>
                    <div className="sm:col-span-9">
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Full Name (as per Govt. ID / Passport) *
                      </label>
                      <input
                        type="text"
                        required
                        value={paxFullName}
                        onChange={(e) => setPaxFullName(e.target.value)}
                        placeholder="e.g. Aarav Sharma"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      />
                    </div>
                    <div className="sm:col-span-6">
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Email for E-Ticket *
                      </label>
                      <input
                        type="email"
                        required
                        value={paxEmail}
                        onChange={(e) => setPaxEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      />
                    </div>
                    <div className="sm:col-span-6">
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Mobile / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={paxPhone}
                        onChange={(e) => setPaxPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      />
                    </div>
                    <div className="sm:col-span-12">
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Passport Number (Required for International Flights)
                      </label>
                      <input
                        type="text"
                        value={paxPassport}
                        onChange={(e) => setPaxPassport(e.target.value)}
                        placeholder="Optional for domestic routes"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono outline-none focus:border-[#0062E3]"
                      />
                    </div>
                  </div>

                  <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                    <div>
                      <div className="text-xs font-bold text-[#05203C]">
                        Add Trip Cancellation &amp; Delay Protection
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Instant refund coverage for medical emergencies &amp; delays
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#05203C]">
                        +{formatMoney(299 * passengers, currency)}
                      </span>
                      <input
                        type="checkbox"
                        checked={addTravelProtection}
                        onChange={(e) => setAddTravelProtection(e.target.checked)}
                        className="w-4 h-4 accent-[#0062E3]"
                      />
                    </div>
                  </label>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setBookingStep("fare")}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-[#05203C] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Fares
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Proceed to Payment Gateway</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}

              {bookingStep === "payment" && (
                <PaymentGatewayStep
                  vertical="flight"
                  itemTitle={`${selectedFlight.legs[0].origin} → ${
                    selectedFlight.legs[selectedFlight.legs.length - 1].destination
                  } (${selectedFlight.legs[0].airlineName})`}
                  itemSubtitle={`${selectedDate} · ${
                    (selectedFareOpt || selectedFlight.fareOptions[0]).provider
                  }`}
                  baseAmountINR={
                    (selectedFareOpt || selectedFlight.fareOptions[0]).totalINR +
                    (addTravelProtection ? 299 * passengers : 0)
                  }
                  currency={currency}
                  customerName={`${paxTitle} ${paxFullName}`}
                  customerEmail={paxEmail}
                  customerPhone={paxPhone}
                  onBack={() => setBookingStep("traveler")}
                  onSuccess={(receipt) => {
                    setPaymentReceipt(receipt);
                    setBookingStep("confirmed");
                    onBookFlight({
                      id: createFlightTripId(),
                      type: "flight",
                      title: `${selectedFlight.legs[0].origin} → ${
                        selectedFlight.legs[selectedFlight.legs.length - 1]
                          .destination
                      } (${selectedFlight.legs[0].airlineName})`,
                      subtitle: `${selectedDate} · ${paxTitle} ${paxFullName} · Paid via ${receipt.method.toUpperCase()}`,
                      priceINR: receipt.paidAmountINR,
                      refCode: receipt.bookingRef,
                      bookedAt: receipt.paymentId,
                    });
                  }}
                />
              )}

              {bookingStep === "confirmed" && paymentReceipt && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#0C8346] text-white flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-extrabold text-emerald-950">
                    Payment Successful &amp; Flight E-Ticket Issued!
                  </h4>
                  <p className="text-sm text-emerald-800">
                    PNR / Ref: <strong className="font-mono">{paymentReceipt.bookingRef}</strong>
                    <br />
                    Payment ID: <strong className="font-mono">{paymentReceipt.paymentId}</strong> ·{" "}
                    <span>{paymentReceipt.gatewayMode}</span>
                  </p>
                  <p className="text-xs text-emerald-700">
                    E-Ticket sent to <strong>{paxEmail}</strong> and saved in Profile →{" "}
                    <span className="inline-flex items-center gap-1 font-bold">
                      <Briefcase className="w-3.5 h-3.5" /> My Trips
                    </span>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedFlight(null)}
                    className="px-5 py-2.5 rounded-xl bg-[#05203C] text-white text-sm font-bold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
