"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  CheckCircle2,
  MapPin,
  Navigation,
  ShieldCheck,
  Star,
  User,
  X,
} from "lucide-react";
import PaymentGatewayStep, { type PaymentReceipt } from "./PaymentGatewayStep";
import { formatMoney } from "@/lib/currency";
import type { BusResult, BusSeat, CurrencyCode } from "@/lib/types";
import type { SavedTripItem } from "./FlightsResults";

interface BusesResultsProps {
  from: string;
  to: string;
  travelDate: string;
  buses: BusResult[];
  currency: CurrencyCode;
  loading: boolean;
  dataSource?: string;
  onBookBus: (item: SavedTripItem) => void;
}

type BookingStep = "seats" | "points" | "passenger" | "payment" | "confirmed";

function generateBookingMeta(prefix: string) {
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return {
    id: `trip-${Date.now()}-${randomPart}`,
    refCode: `${prefix}${randomPart}`,
    bookedAt: new Date().toLocaleTimeString(),
  };
}

export default function BusesResults({
  from,
  to,
  travelDate,
  buses,
  currency,
  loading,
  dataSource,
  onBookBus,
}: BusesResultsProps) {
  const [acOnly, setAcOnly] = useState(false);
  const [sleeperOnly, setSleeperOnly] = useState(false);
  const [primoOnly, setPrimoOnly] = useState(false);

  const [activeBus, setActiveBus] = useState<BusResult | null>(null);
  const [activeDeck, setActiveDeck] = useState<"lower" | "upper">("lower");
  const [selectedSeats, setSelectedSeats] = useState<BusSeat[]>([]);
  const [boardingPoint, setBoardingPoint] = useState("");
  const [droppingPoint, setDroppingPoint] = useState("");
  const [step, setStep] = useState<BookingStep>("seats");

  const [paxName, setPaxName] = useState("");
  const [paxAge, setPaxAge] = useState("28");
  const [paxGender, setPaxGender] = useState<"Male" | "Female" | "Other">("Male");
  const [paxPhone, setPaxPhone] = useState("");
  const [paxEmail, setPaxEmail] = useState("");
  const [paymentReceipt, setPaymentReceipt] = useState<PaymentReceipt | null>(null);

  const filtered = useMemo(() => {
    return buses.filter((b) => {
      if (acOnly && !b.ac) return false;
      if (sleeperOnly && !b.sleeper) return false;
      if (primoOnly && !b.primo) return false;
      return true;
    });
  }, [buses, acOnly, sleeperOnly, primoOnly]);

  const openBusSeatPicker = (bus: BusResult) => {
    setActiveBus(bus);
    setActiveDeck("lower");
    setSelectedSeats([]);
    setBoardingPoint(bus.boardingPoints[0]?.point || "");
    setDroppingPoint(bus.droppingPoints[0]?.point || "");
    setStep("seats");
    setPaymentReceipt(null);
  };

  const toggleSeat = (seat: BusSeat) => {
    if (seat.status === "booked") return;
    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.id === seat.id);
      if (exists) return prev.filter((s) => s.id !== seat.id);
      if (prev.length >= 6) return prev;
      return [...prev, seat];
    });
  };

  const totalFareINR = selectedSeats.reduce((acc, s) => acc + s.priceINR, 0);

  const handleGoToBusPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBus) return;
    setStep("payment");
  };

  const handlePaymentComplete = (receipt: PaymentReceipt) => {
    if (!activeBus) return;
    const meta = generateBookingMeta("BUS");
    setPaymentReceipt(receipt);
    setStep("confirmed");
    onBookBus({
      id: meta.id,
      type: "bus",
      title: `${activeBus.operator} · ${activeBus.originCity} → ${activeBus.destinationCity}`,
      subtitle: `Seats ${selectedSeats
        .map((s) => s.label)
        .join(", ")} · ${boardingPoint} → ${droppingPoint}`,
      priceINR: receipt.paidAmountINR,
      refCode: receipt.bookingRef,
      bookedAt: receipt.paymentId,
    });
  };

  const renderDeckGrid = (bus: BusResult, deck: "lower" | "upper") => {
    const deckSeats = bus.seatMap.filter((s) => s.deck === deck);
    const rows = Array.from(new Set(deckSeats.map((s) => s.row))).sort((a, b) => a - b);

    return (
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            {deck === "lower" ? "Lower Deck" : "Upper Deck"} · 2+1 Layout
          </span>
          {deck === "lower" && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
              Driver Front
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          {rows.map((r) => {
            const leftW = deckSeats.find((s) => s.row === r && s.side === "left-window");
            const leftA = deckSeats.find((s) => s.row === r && s.side === "left-aisle");
            const rightS = deckSeats.find((s) => s.row === r && s.side === "right-single");

            const renderSeatBtn = (seat?: BusSeat) => {
              if (!seat) return <div className="w-12 h-10" />;
              const isSelected = selectedSeats.some((s) => s.id === seat.id);
              const isBooked = seat.status === "booked";
              const isLadies = seat.status === "ladies";
              const isSleeper = seat.kind === "sleeper";

              return (
                <button
                  key={seat.id}
                  type="button"
                  disabled={isBooked}
                  onClick={() => toggleSeat(seat)}
                  title={`${seat.label} (${seat.kind}) · ${formatMoney(seat.priceINR, currency)}`}
                  className={`relative flex flex-col items-center justify-center rounded-lg border text-[11px] font-mono font-bold transition-all ${
                    isSleeper ? "w-14 h-12" : "w-11 h-10"
                  } ${
                    isBooked
                      ? "bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed"
                      : isSelected
                      ? "bg-[#0062E3] text-white border-[#0062E3] shadow-sm cursor-pointer"
                      : isLadies
                      ? "bg-pink-50 text-pink-700 border-pink-300 hover:border-pink-500 cursor-pointer"
                      : "bg-white text-[#05203C] border-slate-300 hover:border-[#0062E3] cursor-pointer"
                  }`}
                >
                  <span>{seat.label}</span>
                  <span className={`text-[9px] font-sans ${isSelected ? "text-blue-100" : "text-slate-400"}`}>
                    {formatMoney(seat.priceINR, currency)}
                  </span>
                </button>
              );
            };

            return (
              <div key={r} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {renderSeatBtn(leftW)}
                  {renderSeatBtn(leftA)}
                </div>
                <div className="text-[10px] font-mono text-slate-300 select-none">
                  AISLE
                </div>
                <div>{renderSeatBtn(rightS)}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-[#05203C]">
              Buses: {from} → {to}
            </h2>
            {dataSource && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0062E3]">
                {dataSource}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {travelDate} · Zero booking charges, live seat map &amp; GPS tracking
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAcOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              acOnly
                ? "bg-[#0062E3] text-white border-[#0062E3]"
                : "bg-slate-50 text-slate-600 border-slate-200"
            }`}
          >
            AC Buses
          </button>
          <button
            type="button"
            onClick={() => setSleeperOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              sleeperOnly
                ? "bg-[#0062E3] text-white border-[#0062E3]"
                : "bg-slate-50 text-slate-600 border-slate-200"
            }`}
          >
            Sleeper
          </button>
          <button
            type="button"
            onClick={() => setPrimoOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              primoOnly
                ? "bg-[#0062E3] text-white border-[#0062E3]"
                : "bg-slate-50 text-slate-600 border-slate-200"
            }`}
          >
            Primo Top-Rated
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((k) => (
            <div
              key={k}
              className="h-36 bg-white rounded-2xl border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((bus) => (
            <article
              key={bus.id}
              className="bg-white rounded-2xl border border-slate-200 hover:border-[#0062E3]/60 hover:shadow-md transition-all p-4 sm:p-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-4 space-y-1">
                  <div className="flex items-center gap-2">
                    <Bus className="w-4 h-4 text-[#0062E3]" />
                    <h3 className="font-extrabold text-base text-[#05203C]">
                      {bus.operator}
                    </h3>
                    {bus.primo && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                        Primo
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{bus.busType}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0C8346] text-white text-xs font-bold">
                      <Star className="w-3 h-3 fill-white" />
                      {bus.rating}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      ({bus.reviewCount} ratings)
                    </span>
                    {bus.liveTracking && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#0062E3] font-semibold">
                        <Navigation className="w-3 h-3" /> Live GPS
                      </span>
                    )}
                  </div>
                </div>

                <div className="md:col-span-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-lg font-extrabold text-[#05203C]">
                      {bus.departureTime}
                    </div>
                    <div className="text-xs text-slate-500">{bus.originCity}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[11px] font-semibold text-slate-500">
                      {bus.durationText}
                      {bus.distanceKm ? ` · ${bus.distanceKm} km` : ""}
                    </div>
                    <div className="w-24 h-[2px] bg-slate-200 my-1" />
                    <div className="text-[10px] text-[#0C8346] font-bold">
                      {bus.seatsAvailable} seats available
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-lg font-extrabold text-[#05203C]">
                      {bus.arrivalTime}
                    </div>
                    <div className="text-xs text-slate-500">
                      {bus.destinationCity}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0">
                  <div className="text-left md:text-right">
                    <div className="text-[11px] text-slate-400 line-through font-mono">
                      {formatMoney(bus.marketAvgINR, currency)}
                    </div>
                    <div className="font-mono text-xl font-extrabold text-[#05203C]">
                      {formatMoney(bus.priceINR, currency)}
                    </div>
                    <div className="text-[10px] text-slate-500">starts per seat</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBusSeatPicker(bus)}
                    className="px-4 py-2.5 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
                  >
                    View Seats
                  </button>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                {bus.amenities.map((am) => (
                  <span
                    key={am}
                    className="px-2 py-0.5 rounded bg-slate-100 text-slate-600"
                  >
                    {am}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Multi-Step Interactive Bus Seat Map & Booking Modal */}
      {activeBus && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            {/* Header + Step Indicator */}
            <div className="bg-[#05203C] text-white px-6 py-4 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-extrabold text-base">
                  {activeBus.operator} · {activeBus.originCity} → {activeBus.destinationCity}
                </h3>
                <p className="text-xs text-slate-300">
                  {activeBus.busType} · Departs {activeBus.departureTime}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBus(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="Close bus booking"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step Bar */}
            {step !== "confirmed" && (
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 grid grid-cols-4 gap-2 text-[11px] sm:text-xs font-bold shrink-0">
                <div className={step === "seats" ? "text-[#0062E3]" : "text-slate-500"}>
                  1. Seats ({selectedSeats.length})
                </div>
                <div className={step === "points" ? "text-[#0062E3]" : "text-slate-500"}>
                  2. Boarding
                </div>
                <div className={step === "passenger" ? "text-[#0062E3]" : "text-slate-500"}>
                  3. Passenger
                </div>
                <div className={step === "payment" ? "text-[#0062E3]" : "text-slate-500"}>
                  4. Payment
                </div>
              </div>
            )}

            {/* Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
              {step === "seats" && (
                <>
                  {/* Legend + Deck Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {activeBus.sleeper ? (
                      <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                        {(["lower", "upper"] as const).map((dk) => (
                          <button
                            key={dk}
                            type="button"
                            onClick={() => setActiveDeck(dk)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                              activeDeck === dk
                                ? "bg-white text-[#05203C] shadow-sm"
                                : "text-slate-600"
                            }`}
                          >
                            {dk} Deck
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-slate-600">
                        Single-Deck Seater Coach
                      </span>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600">
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-white border border-slate-300 inline-block" />{" "}
                        Available
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-[#0062E3] inline-block" />{" "}
                        Selected
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-pink-100 border border-pink-300 inline-block" />{" "}
                        Ladies
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-slate-300 inline-block" />{" "}
                        Booked
                      </span>
                    </div>
                  </div>

                  {/* Interactive Seat Map */}
                  {renderDeckGrid(activeBus, activeDeck)}

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div>
                      <div className="text-xs text-slate-500">
                        {selectedSeats.length > 0
                          ? `Seats: ${selectedSeats.map((s) => s.label).join(", ")}`
                          : "Tap any available seat on the bus layout"}
                      </div>
                      <div className="font-mono text-xl font-extrabold text-[#05203C]">
                        {formatMoney(totalFareINR, currency)}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={selectedSeats.length === 0}
                      onClick={() => setStep("points")}
                      className="px-5 py-2.5 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] disabled:bg-slate-300 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span>Select Boarding Point</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}

              {step === "points" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#0062E3]" />
                        Boarding Point
                      </label>
                      {activeBus.boardingPoints.map((bp) => (
                        <button
                          key={bp.point}
                          type="button"
                          onClick={() => setBoardingPoint(bp.point)}
                          className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                            boardingPoint === bp.point
                              ? "border-[#0062E3] bg-blue-50/60"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center justify-between text-sm font-bold text-[#05203C]">
                            <span>{bp.point}</span>
                            <span className="font-mono text-xs text-[#0062E3]">
                              {bp.time}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {bp.landmark}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#0C8346]" />
                        Dropping Point
                      </label>
                      {activeBus.droppingPoints.map((dp) => (
                        <button
                          key={dp.point}
                          type="button"
                          onClick={() => setDroppingPoint(dp.point)}
                          className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                            droppingPoint === dp.point
                              ? "border-[#0062E3] bg-blue-50/60"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center justify-between text-sm font-bold text-[#05203C]">
                            <span>{dp.point}</span>
                            <span className="font-mono text-xs text-[#0C8346]">
                              {dp.time}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {dp.landmark}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setStep("seats")}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-[#05203C] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Seats
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep("passenger")}
                      className="px-5 py-2.5 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Continue to Passenger Info</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}

              {step === "passenger" && (
                <form
                  onSubmit={handleGoToBusPayment}
                  className="space-y-4"
                >
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-[#05203C]">
                        Seats: {selectedSeats.map((s) => s.label).join(", ")}
                      </span>
                      <div className="text-slate-500 mt-0.5">
                        {boardingPoint} → {droppingPoint}
                      </div>
                    </div>
                    <span className="font-mono text-base font-extrabold text-[#05203C]">
                      {formatMoney(totalFareINR, currency)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1 mb-1">
                        <User className="w-3.5 h-3.5 text-[#0062E3]" />
                        Primary Passenger Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={paxName}
                        onChange={(e) => setPaxName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Age *
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={99}
                        required
                        value={paxAge}
                        onChange={(e) => setPaxAge(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Gender *
                      </label>
                      <select
                        value={paxGender}
                        onChange={(e) =>
                          setPaxGender(e.target.value as "Male" | "Female" | "Other")
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      >
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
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
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Email for M-Ticket *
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
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setStep("points")}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-[#05203C] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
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

              {step === "payment" && (
                <PaymentGatewayStep
                  vertical="bus"
                  itemTitle={`${activeBus.operator} · ${activeBus.originCity} → ${activeBus.destinationCity}`}
                  itemSubtitle={`Seats: ${selectedSeats
                    .map((s) => s.label)
                    .join(", ")} · Boarding: ${boardingPoint}`}
                  baseAmountINR={totalFareINR}
                  currency={currency}
                  customerName={paxName}
                  customerEmail={paxEmail}
                  customerPhone={paxPhone}
                  onBack={() => setStep("passenger")}
                  onSuccess={handlePaymentComplete}
                />
              )}

              {step === "confirmed" && paymentReceipt && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
                  <CheckCircle2 className="w-11 h-11 text-[#0C8346] mx-auto" />
                  <h4 className="text-lg font-extrabold text-emerald-950">
                    Payment Successful &amp; Bus M-Ticket Confirmed!
                  </h4>
                  <p className="text-sm text-emerald-800">
                    Passenger: <strong>{paxName}</strong> · Seats{" "}
                    <strong>{selectedSeats.map((s) => s.label).join(", ")}</strong>
                    <br />
                    Boarding: <strong>{boardingPoint}</strong> · Ref:{" "}
                    <strong className="font-mono">{paymentReceipt.bookingRef}</strong>
                    <br />
                    Payment ID:{" "}
                    <strong className="font-mono">{paymentReceipt.paymentId}</strong>
                  </p>
                  <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-white px-3 py-1.5 rounded-lg border border-emerald-200">
                    <ShieldCheck className="w-4 h-4" />
                    Saved to your Profile → My Trips
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveBus(null)}
                      className="px-6 py-2.5 rounded-xl bg-[#05203C] text-white text-sm font-bold cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
