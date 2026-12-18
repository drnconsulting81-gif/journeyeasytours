"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin, Plane } from "lucide-react";
import { GLOBAL_AIRPORTS, searchAirports } from "@/lib/airports";
import type { Airport } from "@/lib/types";

interface AirportInputProps {
  label: string;
  valueCode: string;
  onChange: (airport: Airport) => void;
  placeholder?: string;
  variant?: "boxed" | "segmented";
}

export default function AirportInput({
  label,
  valueCode,
  onChange,
  placeholder = "City or airport",
  variant = "boxed",
}: AirportInputProps) {
  const selected = GLOBAL_AIRPORTS.find((a) => a.code === valueCode) || null;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [liveMatches, setLiveMatches] = useState<Airport[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const localMatches = searchAirports(query);
  const matches = liveMatches.length > 0 ? liveMatches : localMatches;

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/airports?q=${encodeURIComponent(query.trim())}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const json = (await res.json()) as { airports?: Airport[] };
          if (json.airports) setLiveMatches(json.airports);
        }
      } catch {
        // fallback to localMatches silently
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0">
      <button
        type="button"
        onClick={() => {
          setQuery("");
          setLiveMatches([]);
          setOpen(true);
        }}
        className={
          variant === "segmented"
            ? "w-full h-full text-left bg-white hover:bg-slate-50 px-4 py-3 transition-colors cursor-pointer"
            : "w-full text-left bg-white hover:bg-slate-50 border border-slate-200 focus:border-[#0062E3] rounded-xl px-3.5 py-2.5 transition-colors cursor-pointer"
        }
      >
        <div className="text-[11px] font-bold text-slate-500">
          {label}
        </div>
        {selected ? (
          <div className="flex items-baseline gap-1.5 mt-0.5 truncate">
            <span className="text-sm sm:text-base font-bold text-[#05203C] truncate">
              {selected.city} ({selected.code})
            </span>
          </div>
        ) : (
          <div className="text-sm sm:text-base font-medium text-slate-400 mt-0.5 truncate">
            {placeholder}
          </div>
        )}
      </button>

      {open && (
        <div className="absolute left-0 right-0 sm:w-80 top-full mt-2 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
          <div className="p-2.5 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 focus-within:border-[#0062E3]">
              <Plane className="w-4 h-4 text-[#0062E3] shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  if (val.trim().length < 2) setLiveMatches([]);
                }}
                placeholder="Search city, country or IATA..."
                className="w-full text-sm text-[#05203C] placeholder:text-slate-400 outline-none bg-transparent"
              />
            </div>
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {matches.length === 0 ? (
              <div className="p-4 text-sm text-slate-500 text-center">
                No matching global airport found
              </div>
            ) : (
              matches.map((airport) => (
                <button
                  key={airport.code}
                  type="button"
                  onClick={() => {
                    onChange(airport);
                    setOpen(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-blue-50/70 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-bold text-sm text-[#05203C] truncate">
                        {airport.city}, {airport.country}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate pl-5">
                      {airport.name}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-xs font-extrabold px-2 py-1 rounded bg-[#05203C] text-white">
                      {airport.code}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
