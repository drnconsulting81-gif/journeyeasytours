"use client";

import React, { useState } from "react";
import {
  Bell,
  Briefcase,
  Bus,
  Car,
  ChevronDown,
  Compass,
  Globe,
  Hotel,
  LogOut,
  Menu,
  Palmtree,
  Plane,
  User,
  UserCircle2,
  X,
} from "lucide-react";
import { CURRENCIES } from "@/lib/currency";
import type { CurrencyCode, TravelVertical, UserProfile } from "@/lib/types";

interface NavbarProps {
  activeVertical: TravelVertical;
  onSelectVertical: (v: TravelVertical) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  user: UserProfile | null;
  savedTripsCount: number;
  alertsCount: number;
  onOpenAuthModal: () => void;
  onSignOut: () => void;
  onOpenTripsDrawer: () => void;
  onOpenAlertsModal: () => void;
}

const NAV_ITEMS: { id: TravelVertical; label: string; icon: React.ReactNode }[] = [
  { id: "flights", label: "Flights", icon: <Plane className="w-4 h-4" /> },
  { id: "hotels", label: "Hotels", icon: <Hotel className="w-4 h-4" /> },
  { id: "cabs", label: "Cabs", icon: <Car className="w-4 h-4" /> },
  { id: "buses", label: "Buses", icon: <Bus className="w-4 h-4" /> },
  { id: "holidays", label: "Holidays", icon: <Palmtree className="w-4 h-4" /> },
];

export default function Navbar({
  activeVertical,
  onSelectVertical,
  currency,
  onCurrencyChange,
  user,
  savedTripsCount,
  alertsCount,
  onOpenAuthModal,
  onSignOut,
  onOpenTripsDrawer,
  onOpenAlertsModal,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#05203C] border-b border-white/10 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => {
              onSelectVertical("flights");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-[#0062E3] flex items-center justify-center shadow-sm group-hover:bg-[#0052BF] transition-colors">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight block leading-none">
                JourneyEasy<span className="text-[#60A5FA]">Tours</span>
              </span>
              <span className="text-[10px] text-slate-300 tracking-wider uppercase block mt-0.5">
                Global Fare Search
              </span>
            </div>
          </button>

          {/* Desktop Center Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
            {NAV_ITEMS.map((item) => {
              const active = activeVertical === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectVertical(item.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0062E3] text-white"
                      : "text-slate-200 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Currency Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setCurrencyOpen((o) => !o)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-semibold border border-white/10 transition-colors cursor-pointer"
                aria-label="Select currency"
              >
                <Globe className="w-3.5 h-3.5 text-[#60A5FA]" />
                <span>{currency}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
              </button>

              {currencyOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setCurrencyOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-white text-[#05203C] rounded-xl shadow-2xl border border-slate-200 py-1.5 z-50">
                    {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          onCurrencyChange(code);
                          setCurrencyOpen(false);
                        }}
                        className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between hover:bg-slate-50 cursor-pointer ${
                          currency === code ? "bg-blue-50 text-[#0062E3] font-bold" : ""
                        }`}
                      >
                        <span>
                          {code} · {CURRENCIES[code].name}
                        </span>
                        <span className="font-mono text-xs text-slate-500">
                          {CURRENCIES[code].symbol.trim()}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Price Alerts Button */}
            <button
              type="button"
              onClick={onOpenAlertsModal}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-semibold border border-white/10 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#60A5FA]" />
              <span>Fare Alerts</span>
              {alertsCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-[#0062E3] text-white font-bold">
                  {alertsCount}
                </span>
              )}
            </button>

            {/* Profile / Sign In Button */}
            <div className="relative">
              {!user ? (
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0062E3] hover:bg-[#0052BF] text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer"
                >
                  <UserCircle2 className="w-4 h-4" />
                  <span>Profile · Log in</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((v) => !v)}
                    className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#0062E3] text-white text-xs font-extrabold flex items-center justify-center">
                      {user.avatarInitials}
                    </span>
                    <span className="hidden sm:inline max-w-[120px] truncate">
                      {user.name.split(" ")[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                  </button>

                  {profileMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setProfileMenuOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-64 bg-white text-[#05203C] rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                          <div className="font-extrabold text-sm truncate">
                            {user.name}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {user.email}
                          </div>
                          <span className="inline-block mt-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-50 text-[#0062E3]">
                            {user.provider === "google" ? "Google Account" : "Member"}
                          </span>
                        </div>

                        <div className="py-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setProfileMenuOpen(false);
                              onOpenTripsDrawer();
                            }}
                            className="w-full px-4 py-2.5 text-left text-sm font-semibold hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <Briefcase className="w-4 h-4 text-[#0062E3]" />
                              My Trips &amp; Inquiries
                            </span>
                            {savedTripsCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full bg-[#0062E3] text-white text-[10px] font-bold">
                                {savedTripsCount}
                              </span>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setProfileMenuOpen(false);
                              onOpenAlertsModal();
                            }}
                            className="w-full px-4 py-2.5 text-left text-sm font-semibold hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                          >
                            <Bell className="w-4 h-4 text-[#0062E3]" />
                            Fare Alerts ({alertsCount})
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setProfileMenuOpen(false);
                              onSignOut();
                            }}
                            className="w-full px-4 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2 border-t border-slate-100 mt-1 cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            Sign out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg bg-white/10 hover:bg-white/15 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#082B4F] border-t border-white/10 px-4 py-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const active = activeVertical === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectVertical(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                      active
                        ? "bg-[#0062E3] text-white"
                        : "bg-white/5 text-slate-200"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  onOpenAlertsModal();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold bg-white/5 text-slate-200"
              >
                <Bell className="w-4 h-4 text-[#60A5FA]" />
                <span>Fare Alerts ({alertsCount})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (user) onOpenTripsDrawer();
                  else onOpenAuthModal();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold bg-white/5 text-slate-200"
              >
                <User className="w-4 h-4 text-[#60A5FA]" />
                <span>{user ? "My Trips" : "Sign In / Up"}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Sticky Bottom App Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(5,32,60,0.08)]">
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const active = activeVertical === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectVertical(item.id)}
                className={`flex flex-col items-center justify-center py-2 text-[11px] font-semibold transition-colors ${
                  active ? "text-[#0062E3]" : "text-slate-500"
                }`}
              >
                <div
                  className={`p-1 rounded-lg mb-0.5 ${
                    active ? "bg-blue-50 text-[#0062E3]" : ""
                  }`}
                >
                  {item.icon}
                </div>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
