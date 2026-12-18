"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Palmtree,
  Plane,
  Send,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { formatMoney } from "@/lib/currency";
import type {
  CurrencyCode,
  HolidayInquiryRecord,
  HolidayPackage,
} from "@/lib/types";

interface HolidaysSectionProps {
  packages: HolidayPackage[];
  currency: CurrencyCode;
  defaultTravelDate: string;
  regionFilter: string;
  categoryFilter: string;
  onRegionChange: (r: string) => void;
  onCategoryChange: (c: string) => void;
  selectedPackage: HolidayPackage | null;
  onSelectPackage: (pkg: HolidayPackage | null) => void;
  onInquirySubmitted: (record: HolidayInquiryRecord) => void;
}

const CATEGORIES = [
  "All",
  "Honeymoon",
  "Family",
  "Adventure",
  "Luxury",
  "Beach",
  "Visa-Free",
];

export default function HolidaysSection({
  packages,
  currency,
  defaultTravelDate,
  regionFilter,
  categoryFilter,
  onRegionChange,
  onCategoryChange,
  selectedPackage,
  onSelectPackage,
  onInquirySubmitted,
}: HolidaysSectionProps) {
  const [searchText, setSearchText] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [departureCity, setDepartureCity] = useState("New Delhi");
  const [travelDate, setTravelDate] = useState(defaultTravelDate);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [hotelPreference, setHotelPreference] = useState("4 Star Premium");
  const [budgetPerPerson, setBudgetPerPerson] = useState("₹40,000 – ₹75,000");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedInquiry, setConfirmedInquiry] =
    useState<HolidayInquiryRecord | null>(null);

  const filtered = useMemo(() => {
    return packages.filter((p) => {
      if (regionFilter !== "All" && p.region !== regionFilter) return false;
      if (categoryFilter !== "All" && p.category !== categoryFilter)
        return false;
      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.destination.toLowerCase().includes(q) ||
          p.country.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [packages, regionFilter, categoryFilter, searchText]);

  const openPackageForm = (pkg: HolidayPackage) => {
    setConfirmedInquiry(null);
    setSubmitError(null);
    onSelectPackage(pkg);
  };

  async function handleSubmitInquiry(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPackage) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/holidays/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: selectedPackage.id,
          packageTitle: selectedPackage.title,
          destination: `${selectedPackage.destination}, ${selectedPackage.country}`,
          fullName,
          email,
          phone,
          departureCity,
          travelDate,
          adults,
          children,
          hotelPreference,
          budgetPerPerson,
          specialRequests,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json.error || "Unable to submit inquiry.");
      } else {
        setConfirmedInquiry(json.inquiry);
        onInquirySubmitted(json.inquiry);
      }
    } catch {
      setSubmitError("Network error while submitting your holiday inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="holidays-showcase" className="space-y-6">
      {/* Section Header + Filters */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0062E3] text-xs font-extrabold uppercase tracking-wider mb-2">
            <Palmtree className="w-3.5 h-3.5" />
            Curated Holiday Packages
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#05203C]">
            Click Any Holiday to Customize &amp; Get Instant Quote
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Flights, hotels, transfers &amp; curated itineraries bundled at wholesale prices. Select a package to fill your trip details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search Bali, Swiss, Kashmir..."
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-[#0062E3]"
          />
          <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1">
            {["All", "International", "Domestic"].map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => onRegionChange(reg)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  regionFilter === reg
                    ? "bg-[#05203C] text-white"
                    : "text-slate-600 hover:text-[#05203C]"
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onCategoryChange(cat)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap border transition-colors cursor-pointer ${
              categoryFilter === cat
                ? "bg-[#0062E3] text-white border-[#0062E3]"
                : "bg-white text-slate-600 border-slate-200 hover:border-[#0062E3]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filtered.map((pkg) => {
          const discountPct = Math.round(
            ((pkg.originalPriceINR - pkg.pricePerPersonINR) /
              pkg.originalPriceINR) *
              100
          );

          return (
            <article
              key={pkg.id}
              onClick={() => openPackageForm(pkg)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openPackageForm(pkg);
                }
              }}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[#0d9488] hover:shadow-xl transition-all flex flex-col cursor-pointer text-left"
            >
              {/* Visual Banner */}
              <div
                className={`h-44 bg-gradient-to-br ${pkg.themeColors} p-4 text-white flex flex-col justify-between relative overflow-hidden`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-black/30 backdrop-blur text-[11px] font-bold">
                    {pkg.nights}N / {pkg.days}D
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-white text-[#0b1f3a] text-xs font-extrabold flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {pkg.rating}
                  </span>
                </div>

                <div>
                  {pkg.badge && (
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#0062E3] text-white text-[10px] font-extrabold uppercase tracking-wide mb-1.5">
                      {pkg.badge}
                    </span>
                  )}
                  <div className="flex items-center gap-1 text-xs text-white/90 font-semibold">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>
                      {pkg.destination}, {pkg.country}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <h3 className="font-extrabold text-base text-[#0b1f3a] group-hover:text-[#0d9488] transition-colors leading-snug">
                    {pkg.title}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {pkg.inclusions.slice(0, 3).map((inc) => (
                      <span
                        key={inc}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium"
                      >
                        {inc}
                      </span>
                    ))}
                    {pkg.flightsIncluded && (
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-teal-50 text-[#0d9488] font-bold inline-flex items-center gap-1">
                        <Plane className="w-3 h-3" /> Flights Inc.
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-400 line-through font-mono">
                        {formatMoney(pkg.originalPriceINR, currency)}
                      </span>
                      <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                        {discountPct}% OFF
                      </span>
                    </div>
                    <div className="font-mono text-xl font-extrabold text-[#0b1f3a]">
                      {formatMoney(pkg.pricePerPersonINR, currency)}
                      <span className="text-[11px] font-sans font-normal text-slate-500">
                        {" "}
                        /person
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-2 rounded-xl bg-[#0062E3] group-hover:bg-[#0052BF] text-white text-xs font-bold transition-colors">
                    Customize &amp; Book
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Holiday Package Detail + Required Inquiry Form Modal */}
      {selectedPackage && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl border border-slate-200">
            {/* Modal Header */}
            <div
              className={`bg-gradient-to-r ${selectedPackage.themeColors} text-white px-6 py-5 flex items-start justify-between gap-4 sticky top-0 z-10`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold mb-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-black/25">
                    {selectedPackage.nights} Nights / {selectedPackage.days} Days
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-black/25">
                    {selectedPackage.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-black/25">
                    Best: {selectedPackage.bestMonths}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold">
                  {selectedPackage.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/90 mt-0.5">
                  {selectedPackage.destination}, {selectedPackage.country} ·{" "}
                  {selectedPackage.hotelCategory}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectPackage(null)}
                className="p-2 rounded-full bg-black/25 hover:bg-black/40 cursor-pointer shrink-0"
                aria-label="Close holiday modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Two-Column Body: Itinerary Left + Inquiry Form Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-7">
              {/* Package Overview & Itinerary */}
              <div className="lg:col-span-6 space-y-5">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500 font-semibold">
                      Starting Package Price
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-2xl font-extrabold text-[#0b1f3a]">
                        {formatMoney(selectedPackage.pricePerPersonINR, currency)}
                      </span>
                      <span className="text-xs text-slate-400 line-through font-mono">
                        {formatMoney(selectedPackage.originalPriceINR, currency)}
                      </span>
                      <span className="text-xs text-slate-500">/ person</span>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <div className="font-bold text-[#0d9488]">
                      {selectedPackage.flightsIncluded
                        ? "Flights Included"
                        : "Land Package (Flights Optional)"}
                    </div>
                    <div className="text-slate-500">
                      {selectedPackage.reviewsCount} verified reviews
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-extrabold uppercase tracking-wider text-[#0b1f3a] mb-2.5 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#0d9488]" />
                    Trip Highlights
                  </h4>
                  <ul className="space-y-2">
                    {selectedPackage.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-start gap-2 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-extrabold uppercase tracking-wider text-[#0b1f3a] mb-2.5 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#0d9488]" />
                    Day-by-Day Itinerary
                  </h4>
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {selectedPackage.itinerarySummary.map((item) => (
                      <div
                        key={item.day}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200/70"
                      >
                        <div className="text-xs font-extrabold text-[#0d9488]">
                          Day {item.day}: {item.title}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {item.summary}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Holiday Inquiry Form */}
              <div className="lg:col-span-6">
                {!confirmedInquiry ? (
                  <form
                    onSubmit={handleSubmitInquiry}
                    className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4"
                  >
                    <div>
                      <h4 className="text-lg font-extrabold text-[#0b1f3a]">
                        Customize &amp; Request Best Quote
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Fill in your travel details below. Our holiday specialist will send a tailored cheapest flight + hotel itinerary within 15 minutes.
                      </p>
                    </div>

                    {submitError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                        {submitError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Aarav Sharma"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-[#0d9488]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-[#0d9488]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          Phone / WhatsApp *
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-[#0d9488]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          Departure City *
                        </label>
                        <input
                          type="text"
                          required
                          value={departureCity}
                          onChange={(e) => setDepartureCity(e.target.value)}
                          placeholder="New Delhi / Mumbai / London"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-[#0d9488]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-700 flex items-center gap-1 mb-1">
                          <Calendar className="w-3.5 h-3.5 text-[#0d9488]" />
                          Preferred Travel Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={travelDate}
                          onChange={(e) => setTravelDate(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-[#0d9488]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-700 flex items-center gap-1 mb-1">
                          <Users className="w-3.5 h-3.5 text-[#0d9488]" />
                          Adults (12+ yrs) *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          required
                          value={adults}
                          onChange={(e) =>
                            setAdults(Math.max(1, Number(e.target.value) || 1))
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-[#0d9488]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          Children (0–11 yrs)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={15}
                          value={children}
                          onChange={(e) =>
                            setChildren(Math.max(0, Number(e.target.value) || 0))
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-[#0d9488]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          Hotel Category
                        </label>
                        <select
                          value={hotelPreference}
                          onChange={(e) => setHotelPreference(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-[#0d9488]"
                        >
                          <option>3 Star Comfort</option>
                          <option>4 Star Premium</option>
                          <option>5 Star Luxury</option>
                          <option>Private Pool Villa</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          Budget Per Person
                        </label>
                        <select
                          value={budgetPerPerson}
                          onChange={(e) => setBudgetPerPerson(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-[#0d9488]"
                        >
                          <option>Under ₹30,000</option>
                          <option>₹30,000 – ₹50,000</option>
                          <option>₹40,000 – ₹75,000</option>
                          <option>₹75,000 – ₹1,25,000</option>
                          <option>₹1,25,000+ Luxury</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          Special Requests / Customization Notes
                        </label>
                        <textarea
                          rows={2}
                          value={specialRequests}
                          onChange={(e) => setSpecialRequests(e.target.value)}
                          placeholder="e.g. Honeymoon setup, vegetarian meals, visa assistance, specific flight timings..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-[#0d9488]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] disabled:bg-slate-400 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {submitting
                          ? "Submitting Inquiry..."
                          : "Submit Holiday Inquiry"}
                      </span>
                    </button>
                  </form>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 space-y-4 text-center">
                    <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="text-xl font-extrabold text-emerald-950">
                        Holiday Inquiry Confirmed!
                      </h4>
                      <p className="text-sm text-emerald-800 mt-1">
                        Thank you, <strong>{confirmedInquiry.fullName}</strong>. Your custom quote request for{" "}
                        <strong>{confirmedInquiry.packageTitle}</strong> has been received.
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-emerald-200 p-4 text-left text-xs space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Reference Number</span>
                        <span className="font-mono font-extrabold text-[#0b1f3a]">
                          {confirmedInquiry.referenceNumber}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Departure &amp; Date</span>
                        <span className="font-bold">
                          {confirmedInquiry.departureCity} ·{" "}
                          {confirmedInquiry.travelDate}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Travelers</span>
                        <span className="font-bold">
                          {confirmedInquiry.adults} Adults,{" "}
                          {confirmedInquiry.children} Children
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Stay Preference</span>
                        <span className="font-bold">
                          {confirmedInquiry.hotelPreference}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectPackage(null)}
                      className="px-6 py-2.5 rounded-xl bg-[#0b1f3a] text-white text-sm font-bold cursor-pointer"
                    >
                      Explore More Packages
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
