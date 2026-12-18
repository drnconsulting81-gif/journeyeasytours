"use client";

import React from "react";
import {
  ArrowRight,
  Compass,
  Globe,
  Headphones,
  Plane,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { formatMoney } from "@/lib/currency";
import type { CurrencyCode } from "@/lib/types";

interface TrustAndDealsSectionProps {
  currency: CurrencyCode;
  onQuickFlightSearch: (origin: string, destination: string) => void;
}

const GLOBAL_CHEAP_ROUTES = [
  { origin: "HYD", originCity: "Hyderabad", dest: "DXB", destCity: "Dubai", fareINR: 10290, tag: "Middle East" },
  { origin: "BOM", originCity: "Mumbai", dest: "LHR", destCity: "London", fareINR: 23490, tag: "Europe" },
  { origin: "BLR", originCity: "Bengaluru", dest: "SIN", destCity: "Singapore", fareINR: 11850, tag: "Asia Pacific" },
  { origin: "DEL", originCity: "New Delhi", dest: "JFK", destCity: "New York", fareINR: 42600, tag: "North America" },
  { origin: "BOM", originCity: "Mumbai", dest: "DPS", destCity: "Bali", fareINR: 14900, tag: "Island Escape" },
  { origin: "LHR", originCity: "London", dest: "CDG", destCity: "Paris", fareINR: 6890, tag: "Euro Hop" },
  { origin: "DXB", originCity: "Dubai", dest: "IST", destCity: "Istanbul", fareINR: 13400, tag: "Eurasia" },
  { origin: "DEL", originCity: "New Delhi", dest: "HND", destCity: "Tokyo", fareINR: 26800, tag: "East Asia" },
];

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=100089025462747",
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/journeyeasytours/",
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@journeyeasytours",
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
];

export default function TrustAndDealsSection({
  currency,
  onQuickFlightSearch,
}: TrustAndDealsSectionProps) {
  return (
    <>
      {/* Global Cheapest Routes */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0062E3]">
              <Globe className="w-3.5 h-3.5" /> Global Fare Deals
            </div>
            <h2 className="text-2xl font-extrabold text-[#05203C] mt-1">
              Cheapest Global Flight Corridors Today
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Tap any route to compare live airline &amp; split-ticket fares
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {GLOBAL_CHEAP_ROUTES.map((rt) => (
            <button
              key={`${rt.origin}-${rt.dest}`}
              type="button"
              onClick={() => onQuickFlightSearch(rt.origin, rt.dest)}
              className="group bg-white rounded-2xl border border-slate-200 hover:border-[#0062E3] hover:shadow-md p-4 text-left transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-2">
                <span>{rt.tag}</span>
                <Plane className="w-3.5 h-3.5 text-[#0062E3] group-hover:translate-x-0.5 transition-transform" />
              </div>
              <div className="flex items-center gap-2 font-extrabold text-base text-[#05203C]">
                <span>{rt.originCity}</span>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{rt.destCity}</span>
              </div>
              <div className="flex items-baseline justify-between mt-3 pt-2.5 border-t border-slate-100">
                <span className="font-mono text-xs text-slate-500">
                  {rt.origin}–{rt.dest}
                </span>
                <span className="font-mono text-sm font-extrabold text-[#0C8346]">
                  from {formatMoney(rt.fareINR, currency)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Why JourneyEasy Beats Skyscanner & Ixigo */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="max-w-2xl mb-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#05203C]">
            Transparent Fares Without Checkout Surprises
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            No hidden convenience fees, smart multi-carrier split-ticketing, and live OpenStreetMap + OSRM routing for stays, cabs, and buses.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: <Zap className="w-5 h-5 text-[#0062E3]" />,
              title: "₹0 Convenience Fee",
              desc: "Most OTAs add ₹350–₹900 at checkout. JourneyEasy shows transparent all-in fares upfront.",
            },
            {
              icon: <Sparkles className="w-5 h-5 text-[#0C8346]" />,
              title: "Split-Ticket Engine",
              desc: "Combines global low-cost & full-service carriers across hubs to unlock cheaper long-haul routes.",
            },
            {
              icon: <ShieldCheck className="w-5 h-5 text-[#05203C]" />,
              title: "Price Match Guarantee",
              desc: "Spot a lower verified fare on Ixigo or Skyscanner within 2 hours? We match it plus travel credit.",
            },
            {
              icon: <Headphones className="w-5 h-5 text-[#0062E3]" />,
              title: "24/7 Trip Concierge",
              desc: "Dedicated support for flight changes, cab pickups, bus boarding, and custom holiday itineraries.",
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
            >
              <div className="w-10 h-10 rounded-lg bg-white shadow-sm border border-slate-200 flex items-center justify-center">
                {feat.icon}
              </div>
              <h3 className="font-extrabold text-sm text-[#05203C]">
                {feat.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer with Social Channels */}
      <footer className="bg-[#05203C] text-slate-300 rounded-2xl p-6 sm:p-8 mb-16 md:mb-6">
        <div className="flex flex-col md:flex-row justify-between gap-8 pb-6 border-b border-white/10">
          <div className="space-y-3 max-w-sm">
            <div className="flex items-center gap-2 text-white font-extrabold text-lg">
              <Compass className="w-5 h-5 text-[#60A5FA]" />
              <span>JourneyEasyTours</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Global travel search and direct booking platform for flights, hotels, airport cabs &amp; car hire, intercity buses, and custom holiday packages.
            </p>
            {/* Social Media Channels */}
            <div className="pt-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Follow Us
              </div>
              <div className="flex items-center gap-2.5">
                {SOCIAL_LINKS.map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={soc.name}
                    title={soc.name}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-[#0062E3] text-white text-xs font-semibold transition-colors"
                  >
                    {soc.icon}
                    <span>{soc.name}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div className="space-y-1.5">
              <div className="font-bold text-white uppercase tracking-wider">
                Travel Verticals
              </div>
              <div>Global Flights</div>
              <div>Hotels &amp; Stays</div>
              <div>Cabs &amp; Car Hire</div>
              <div>Intercity Buses</div>
            </div>
            <div className="space-y-1.5">
              <div className="font-bold text-white uppercase tracking-wider">
                Fare Tools
              </div>
              <div>Multi-City Search</div>
              <div>Zero Convenience Fee</div>
              <div>11-Day Fare Calendar</div>
              <div>Price Drop Alerts</div>
            </div>
            <div className="space-y-1.5">
              <div className="font-bold text-white uppercase tracking-wider">
                Holidays
              </div>
              <div>International Escapes</div>
              <div>Domestic Packages</div>
              <div>Honeymoon Specials</div>
              <div>Custom Quote Desk</div>
            </div>
          </div>
        </div>
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>© {new Date().getFullYear()} JourneyEasyTours. All rights reserved.</span>
          <span>Live OpenStreetMap, OSRM, Travelpayouts &amp; Open ER-API powered · Amadeus/Duffel GDS ready.</span>
        </div>
      </footer>
    </>
  );
}
