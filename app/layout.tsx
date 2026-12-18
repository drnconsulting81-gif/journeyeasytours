import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JourneyEasyTours — Cheapest Global Flights, Hotels, Cabs, Buses & Holidays",
  description:
    "Compare and book the cheapest global flights with zero convenience fees, FareRadar split-ticket savings, curated hotels, intercity buses, airport cabs, and custom holiday packages.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#eff1f5] text-[#05203C]">
        {children}
      </body>
    </html>
  );
}
