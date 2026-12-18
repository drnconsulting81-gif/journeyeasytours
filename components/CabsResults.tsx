"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Car,
  Check,
  Clock,
  Fuel,
  ShieldCheck,
  Star,
  User,
  Users,
  X,
} from "lucide-react";
import PaymentGatewayStep, { type PaymentReceipt } from "./PaymentGatewayStep";
import { formatMoney } from "@/lib/currency";
import type { CabOption, CurrencyCode } from "@/lib/types";
import type { SavedTripItem } from "./FlightsResults";

interface CabsResultsProps {
  tripMode: "hire" | "airport" | "outstation";
  from: string;
  to: string;
  cabs: CabOption[];
  currency: CurrencyCode;
  loading: boolean;
  dataSource?: string;
  onBookCab: (item: SavedTripItem) => void;
}

type CabStep = "details" | "payment" | "confirmed";

function createCabTripId() {
  return `trip-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
}

export default function CabsResults({
  tripMode,
  from,
  to,
  cabs,
  currency,
  loading,
  dataSource,
  onBookCab,
}: CabsResultsProps) {
  const [selectedCab, setSelectedCab] = useState<CabOption | null>(null);
  const [step, setStep] = useState<CabStep>("details");
  const [passengerName, setPassengerName] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");
  const [pickupAddress, setPickupAddress] = useState(from);
  const [paymentReceipt, setPaymentReceipt] = useState<PaymentReceipt | null>(null);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-[#05203C]">
              {tripMode === "hire"
                ? "Car Hire Deals"
                : tripMode === "airport"
                ? "Airport Transfer Cabs"
                : "Outstation Intercity Cabs"}
            </h2>
            {dataSource && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0062E3]">
                {dataSource}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {tripMode === "hire" ? `Pick-up: ${from}` : `${from} → ${to}`} · Zero surge pricing &amp; verified vehicles
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-[#0C8346] text-xs font-bold">
          <ShieldCheck className="w-4 h-4" />
          Free cancellation included
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((k) => (
            <div
              key={k}
              className="h-48 bg-white rounded-2xl border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cabs.map((cab) => (
            <article
              key={cab.id}
              className="bg-white rounded-2xl border border-slate-200 hover:border-[#0062E3]/60 hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#05203C] text-white flex items-center justify-center shrink-0">
                    <Car className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-extrabold text-[#05203C]">
                        {cab.category}
                      </h3>
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {cab.driverRating}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {cab.modelExamples}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-slate-400 line-through font-mono">
                    {formatMoney(cab.marketAvgINR, currency)}
                  </div>
                  <div className="font-mono text-xl font-extrabold text-[#05203C]">
                    {formatMoney(cab.totalINR, currency)}
                  </div>
                  <div className="text-[10px] text-[#0062E3] font-bold">
                    Est. {cab.estimatedKm} km · {formatMoney(cab.perKmINR, currency)}/km
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-400" /> {cab.seats} Seats
                </span>
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" /> {cab.bags} Bags
                </span>
                <span className="inline-flex items-center gap-1">
                  <Fuel className="w-3.5 h-3.5 text-slate-400" /> {cab.fuelType}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" /> {cab.waitTimeMins} min pickup
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap gap-1.5">
                  {cab.features.map((f) => (
                    <span
                      key={f}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium"
                    >
                      {f}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCab(cab);
                    setPickupAddress(from);
                    setStep("details");
                    setPaymentReceipt(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] text-white text-xs font-bold cursor-pointer"
                >
                  Book {cab.category}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedCab && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#05203C] text-white px-6 py-4 flex items-center justify-between sticky top-0 z-10">
              <div>
                <h3 className="font-extrabold text-base">
                  Book {selectedCab.category}
                </h3>
                <p className="text-xs text-slate-300">
                  {tripMode === "hire" ? `Pick-up: ${from}` : `${from} → ${to}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCab(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {step !== "confirmed" && (
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 grid grid-cols-2 gap-2 text-xs font-bold">
                <div className={step === "details" ? "text-[#0062E3]" : "text-slate-500"}>
                  1. Pickup &amp; Rider Details
                </div>
                <div className={step === "payment" ? "text-[#0062E3]" : "text-slate-500"}>
                  2. Payment Gateway
                </div>
              </div>
            )}

            <div className="p-6">
              {step === "details" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setStep("payment");
                  }}
                  className="space-y-3.5"
                >
                  <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 flex justify-between border border-slate-200">
                    <span>All-Inclusive Vehicle Fare</span>
                    <strong className="font-mono text-sm text-[#05203C]">
                      {formatMoney(selectedCab.totalINR, currency)}
                    </strong>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1 mb-1">
                      <User className="w-3.5 h-3.5 text-[#0062E3]" />
                      Rider / Driver Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Email for Receipt *
                      </label>
                      <input
                        type="email"
                        required
                        value={passengerEmail}
                        onChange={(e) => setPassengerEmail(e.target.value)}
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
                        value={passengerPhone}
                        onChange={(e) => setPassengerPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Exact Pickup Address / Terminal *
                    </label>
                    <input
                      type="text"
                      required
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      placeholder="Airport gate, hotel lobby, or street address"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Proceed to Payment Gateway</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {step === "payment" && (
                <PaymentGatewayStep
                  vertical="cab"
                  itemTitle={`${selectedCab.category} · ${
                    tripMode === "hire" ? pickupAddress : `${pickupAddress} → ${to}`
                  }`}
                  itemSubtitle={`${selectedCab.modelExamples} · Est. ${selectedCab.estimatedKm} km`}
                  baseAmountINR={selectedCab.totalINR}
                  currency={currency}
                  customerName={passengerName}
                  customerEmail={passengerEmail}
                  customerPhone={passengerPhone}
                  onBack={() => setStep("details")}
                  onSuccess={(receipt) => {
                    setPaymentReceipt(receipt);
                    setStep("confirmed");
                    onBookCab({
                      id: createCabTripId(),
                      type: "cab",
                      title: `${selectedCab.category} · ${
                        tripMode === "hire" ? pickupAddress : `${pickupAddress} → ${to}`
                      }`,
                      subtitle: `Pickup for ${passengerName} · Paid via ${receipt.method.toUpperCase()}`,
                      priceINR: receipt.paidAmountINR,
                      refCode: receipt.bookingRef,
                      bookedAt: receipt.paymentId,
                    });
                  }}
                />
              )}

              {step === "confirmed" && paymentReceipt && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
                  <Check className="w-10 h-10 text-[#0C8346] mx-auto" />
                  <h4 className="text-lg font-extrabold text-emerald-950">
                    Payment Successful &amp; Cab Confirmed!
                  </h4>
                  <p className="text-sm text-emerald-800">
                    Booking Ref: <strong className="font-mono">{paymentReceipt.bookingRef}</strong>
                    <br />
                    Payment ID: <strong className="font-mono">{paymentReceipt.paymentId}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedCab(null)}
                    className="px-5 py-2 rounded-xl bg-[#05203C] text-white text-sm font-bold cursor-pointer"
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
