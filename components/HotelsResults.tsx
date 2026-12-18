"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Coffee,
  MapPin,
  ShieldCheck,
  Star,
  User,
  X,
} from "lucide-react";
import PaymentGatewayStep, { type PaymentReceipt } from "./PaymentGatewayStep";
import { formatMoney } from "@/lib/currency";
import type { CurrencyCode, HotelResult, HotelRoomType } from "@/lib/types";
import type { SavedTripItem } from "./FlightsResults";

type HotelBookingStep = "room" | "guest" | "payment" | "confirmed";

function createHotelTripId() {
  return `trip-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
}

interface HotelsResultsProps {
  city: string;
  guests: number;
  rooms: number;
  hotels: HotelResult[];
  currency: CurrencyCode;
  loading: boolean;
  dataSource?: string;
  onBookHotel: (item: SavedTripItem) => void;
}

export default function HotelsResults({
  city,
  guests,
  rooms,
  hotels,
  currency,
  loading,
  dataSource,
  onBookHotel,
}: HotelsResultsProps) {
  const [minStars, setMinStars] = useState<number>(0);
  const [breakfastOnly, setBreakfastOnly] = useState(false);
  const [freeCancelOnly, setFreeCancelOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"cheapest" | "rating">("cheapest");
  const [selectedHotel, setSelectedHotel] = useState<HotelResult | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<HotelRoomType | null>(null);
  const [bookingStep, setBookingStep] = useState<HotelBookingStep>("room");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");
  const [paymentReceipt, setPaymentReceipt] = useState<PaymentReceipt | null>(null);

  const filtered = useMemo(() => {
    const res = hotels.filter((h) => {
      if (minStars > 0 && h.stars < minStars) return false;
      if (breakfastOnly && !h.breakfastIncluded) return false;
      if (freeCancelOnly && !h.freeCancellation) return false;
      return true;
    });
    res.sort((a, b) =>
      sortBy === "cheapest"
        ? a.pricePerNightINR - b.pricePerNightINR
        : b.rating - a.rating
    );
    return res;
  }, [hotels, minStars, breakfastOnly, freeCancelOnly, sortBy]);

  return (
    <div className="space-y-5">
      {/* Header & Filter Chips */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-[#05203C]">
              Stays in {city} · {rooms} {rooms === 1 ? "Room" : "Rooms"}, {guests}{" "}
              {guests === 1 ? "Guest" : "Guests"}
            </h2>
            {dataSource && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0062E3]">
                {dataSource}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Member wholesale rates compared live against MakeMyTrip &amp; Booking.com
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[0, 4, 5].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setMinStars(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                minStars === st
                  ? "bg-[#0062E3] text-white border-[#0062E3]"
                  : "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              {st === 0 ? "All Stars" : `${st}★ & Up`}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setBreakfastOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              breakfastOnly
                ? "bg-blue-50 text-[#0062E3] border-[#0062E3]"
                : "bg-slate-50 text-slate-600 border-slate-200"
            }`}
          >
            Breakfast Included
          </button>
          <button
            type="button"
            onClick={() => setFreeCancelOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              freeCancelOnly
                ? "bg-blue-50 text-[#0062E3] border-[#0062E3]"
                : "bg-slate-50 text-slate-600 border-slate-200"
            }`}
          >
            Free Cancellation
          </button>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "cheapest" | "rating")}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-[#0b1f3a] outline-none"
          >
            <option value="cheapest">Sort: Lowest Price</option>
            <option value="rating">Sort: Guest Rating</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((k) => (
            <div
              key={k}
              className="h-80 bg-white rounded-2xl border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((hotel) => (
            <article
              key={hotel.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all flex flex-col"
            >
              <div
                className={`h-40 bg-gradient-to-br ${hotel.imageGradient} p-4 flex flex-col justify-between text-white relative`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-black/30 backdrop-blur text-[11px] font-bold">
                    {hotel.propertyType} · {hotel.stars}★
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-white text-[#0b1f3a] font-extrabold text-xs flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {hotel.rating}
                  </span>
                </div>
                <div>
                  {hotel.accentTag && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#0062E3] text-white text-[10px] font-extrabold uppercase tracking-wide mb-1">
                      {hotel.accentTag}
                    </span>
                  )}
                  <h3 className="text-lg font-extrabold leading-tight">
                    {hotel.name}
                  </h3>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                    <span className="truncate">
                      {hotel.neighborhood} · {hotel.distanceToCenterKm} km from center
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {hotel.amenities.slice(0, 4).map((am) => (
                      <span
                        key={am}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium"
                      >
                        {am}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs font-semibold">
                    {hotel.breakfastIncluded && (
                      <span className="text-emerald-700 flex items-center gap-1">
                        <Coffee className="w-3.5 h-3.5" /> Breakfast Free
                      </span>
                    )}
                    {hotel.freeCancellation && (
                      <span className="text-[#0d9488] flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Free Cancel
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-slate-400 line-through font-mono">
                      {formatMoney(hotel.marketAvgINR, currency)} / night
                    </div>
                    <div className="font-mono text-xl font-extrabold text-[#0b1f3a]">
                      {formatMoney(hotel.pricePerNightINR, currency)}
                      <span className="text-xs font-sans font-normal text-slate-500">
                        {" "}
                        /night
                      </span>
                    </div>
                    <div className="text-[10px] text-emerald-700 font-bold">
                      Only {hotel.roomsLeft} rooms left at this rate
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedHotel(hotel);
                      setSelectedRoom(hotel.roomTypes[0]);
                      setBookingStep("room");
                      setPaymentReceipt(null);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] text-white text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    Select Room
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Multi-Step Hotel Room, Guest & Payment Gateway Modal */}
      {selectedHotel && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#05203C] text-white px-6 py-4 flex items-center justify-between sticky top-0 z-10">
              <div>
                <h3 className="text-lg font-extrabold">{selectedHotel.name}</h3>
                <p className="text-xs text-slate-300">
                  {selectedHotel.neighborhood} · {selectedHotel.city}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedHotel(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {bookingStep !== "confirmed" && (
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 grid grid-cols-3 gap-2 text-xs font-bold">
                <div className={bookingStep === "room" ? "text-[#0062E3]" : "text-slate-500"}>
                  1. Select Room
                </div>
                <div className={bookingStep === "guest" ? "text-[#0062E3]" : "text-slate-500"}>
                  2. Guest Details
                </div>
                <div className={bookingStep === "payment" ? "text-[#0062E3]" : "text-slate-500"}>
                  3. Payment Gateway
                </div>
              </div>
            )}

            <div className="p-6 space-y-4">
              {bookingStep === "room" && (
                <>
                  <div className="space-y-2.5">
                    {selectedHotel.roomTypes.map((rm) => {
                      const active = selectedRoom?.id === rm.id;
                      return (
                        <button
                          key={rm.id}
                          type="button"
                          onClick={() => setSelectedRoom(rm)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                            active
                              ? "border-[#0062E3] bg-blue-50/50"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="font-extrabold text-sm text-[#05203C]">
                                {rm.name}
                              </div>
                              <div className="text-xs text-slate-500">
                                {rm.beds} · {rm.sizeSqFt} sq.ft · {rm.perks.join(" · ")}
                              </div>
                            </div>
                            <div className="font-mono font-extrabold text-base text-[#05203C]">
                              {formatMoney(rm.pricePerNightINR * rooms, currency)}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setBookingStep("guest")}
                    className="w-full py-3 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      Continue to Guest Details ·{" "}
                      {formatMoney(
                        (selectedRoom || selectedHotel.roomTypes[0])
                          .pricePerNightINR * rooms,
                        currency
                      )}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}

              {bookingStep === "guest" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setBookingStep("payment");
                  }}
                  className="space-y-4"
                >
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-[#0062E3]" />
                    Primary Guest Information ({rooms} Room, {guests} Guests)
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Guest Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Full Name (as per Photo ID)"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Email for Hotel Voucher *
                      </label>
                      <input
                        type="email"
                        required
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Mobile / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Check-in Request (Optional)
                      </label>
                      <input
                        type="text"
                        value={specialRequest}
                        onChange={(e) => setSpecialRequest(e.target.value)}
                        placeholder="e.g. Early check-in, high floor, airport pickup"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setBookingStep("room")}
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

              {bookingStep === "payment" && (
                <PaymentGatewayStep
                  vertical="hotel"
                  itemTitle={selectedHotel.name}
                  itemSubtitle={`${
                    (selectedRoom || selectedHotel.roomTypes[0]).name
                  } · ${rooms} Room(s)`}
                  baseAmountINR={
                    (selectedRoom || selectedHotel.roomTypes[0]).pricePerNightINR *
                    rooms
                  }
                  currency={currency}
                  customerName={guestName}
                  customerEmail={guestEmail}
                  customerPhone={guestPhone}
                  allowPayAtHotel={selectedHotel.freeCancellation}
                  onBack={() => setBookingStep("guest")}
                  onSuccess={(receipt) => {
                    setPaymentReceipt(receipt);
                    setBookingStep("confirmed");
                    const rm = selectedRoom || selectedHotel.roomTypes[0];
                    onBookHotel({
                      id: createHotelTripId(),
                      type: "hotel",
                      title: selectedHotel.name,
                      subtitle: `${rm.name} · ${rooms} Room(s) · ${receipt.status}`,
                      priceINR:
                        receipt.paidAmountINR || receipt.dueAtPropertyINR,
                      refCode: receipt.bookingRef,
                      bookedAt: receipt.paymentId,
                    });
                  }}
                />
              )}

              {bookingStep === "confirmed" && paymentReceipt && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
                  <Check className="w-10 h-10 text-[#0C8346] mx-auto" />
                  <h4 className="text-lg font-extrabold text-emerald-950">
                    Hotel Booking Confirmed!
                  </h4>
                  <p className="text-sm text-emerald-800">
                    Voucher Ref: <strong className="font-mono">{paymentReceipt.bookingRef}</strong>
                    <br />
                    Transaction: <strong className="font-mono">{paymentReceipt.paymentId}</strong> ·{" "}
                    <span>{paymentReceipt.status}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedHotel(null)}
                    className="px-5 py-2 rounded-xl bg-[#05203C] text-white text-sm font-bold cursor-pointer"
                  >
                    Close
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
