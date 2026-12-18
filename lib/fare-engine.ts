import { AIRLINES, findAirport } from "./airports";
import type {
  Airport,
  CabinClass,
  DailyFarePoint,
  FlightFareOption,
  FlightItinerary,
  SpecialFareType,
} from "./types";

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function addMinutesToTime(hhmm: string, minsToAdd: number): { time: string; dayOffset: number } {
  const [h, m] = hhmm.split(":").map(Number);
  const total = h * 60 + m + minsToAdd;
  const dayOffset = Math.floor(total / 1440);
  const rem = ((total % 1440) + 1440) % 1440;
  const nh = Math.floor(rem / 60);
  const nm = rem % 60;
  return {
    time: `${nh.toString().padStart(2, "0")}:${nm.toString().padStart(2, "0")}`,
    dayOffset,
  };
}

function estimateRouteProfile(origin: Airport, dest: Airport): {
  baseFareINR: number;
  baseDurationMins: number;
  hubs: string[];
  airlines: string[];
} {
  const sameRegion = origin.region === dest.region;
  if (origin.region === "India" && dest.region === "India") {
    return {
      baseFareINR: 3450,
      baseDurationMins: 135,
      hubs: ["DEL", "BOM", "BLR", "HYD"],
      airlines: ["6E", "QP", "IX", "AI"],
    };
  }
  if (
    (origin.region === "India" && dest.region === "Middle East") ||
    (dest.region === "India" && origin.region === "Middle East")
  ) {
    return {
      baseFareINR: 10800,
      baseDurationMins: 225,
      hubs: ["DXB", "DOH", "AUH", "BOM"],
      airlines: ["IX", "FZ", "6E", "EK", "QR", "EY"],
    };
  }
  if (
    (origin.region === "India" && dest.region === "Asia Pacific") ||
    (dest.region === "India" && origin.region === "Asia Pacific")
  ) {
    return {
      baseFareINR: 13200,
      baseDurationMins: 330,
      hubs: ["SIN", "BKK", "KUL", "DEL"],
      airlines: ["AK", "TR", "6E", "SQ", "TG", "AI"],
    };
  }
  if (sameRegion && origin.region === "Europe") {
    return {
      baseFareINR: 7800,
      baseDurationMins: 145,
      hubs: ["FRA", "AMS", "CDG", "LHR"],
      airlines: ["LH", "AF", "KL", "BA", "TK"],
    };
  }
  if (sameRegion && origin.region === "North America") {
    return {
      baseFareINR: 12400,
      baseDurationMins: 230,
      hubs: ["ORD", "JFK", "YYZ", "SFO"],
      airlines: ["UA", "DL", "AC"],
    };
  }
  if (
    (origin.region === "Europe" && dest.region === "North America") ||
    (dest.region === "Europe" && origin.region === "Europe") ||
    (origin.region === "North America" && dest.region === "Europe")
  ) {
    return {
      baseFareINR: 34200,
      baseDurationMins: 485,
      hubs: ["LHR", "CDG", "AMS", "JFK", "FRA"],
      airlines: ["BA", "AF", "KL", "LH", "UA", "DL", "AC"],
    };
  }
  if (
    (origin.region === "India" && dest.region === "Europe") ||
    (dest.region === "India" && origin.region === "Europe")
  ) {
    return {
      baseFareINR: 24900,
      baseDurationMins: 540,
      hubs: ["DXB", "DOH", "IST", "FRA"],
      airlines: ["AI", "TK", "EK", "QR", "LH", "BA", "6E"],
    };
  }
  if (
    (origin.region === "India" && dest.region === "North America") ||
    (dest.region === "India" && origin.region === "North America")
  ) {
    return {
      baseFareINR: 44800,
      baseDurationMins: 910,
      hubs: ["DXB", "DOH", "LHR", "FRA", "IST"],
      airlines: ["AI", "EK", "QR", "LH", "UA", "TK", "BA"],
    };
  }

  // Cross-continental global fallback
  return {
    baseFareINR: sameRegion ? 14900 : 38500,
    baseDurationMins: sameRegion ? 210 : 690,
    hubs: ["DXB", "SIN", "LHR", "DOH", "IST", "FRA"],
    airlines: ["EK", "QR", "SQ", "TK", "LH", "BA", "UA", "NH"],
  };
}

export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  cabinClass?: CabinClass;
  specialFare?: SpecialFareType;
  passengers?: number;
}

export function generateDailyFareCalendar(
  originCode: string,
  destinationCode: string,
  centerDateStr: string,
  cabinClass: CabinClass = "Economy"
): DailyFarePoint[] {
  const origin = findAirport(originCode);
  const dest = findAirport(destinationCode);
  const profile = estimateRouteProfile(origin, dest);
  const cabinMult =
    cabinClass === "First"
      ? 3.8
      : cabinClass === "Business"
      ? 2.45
      : cabinClass === "Premium Economy"
      ? 1.48
      : 1;

  const baseDate = centerDateStr ? new Date(centerDateStr) : new Date();
  const points: DailyFarePoint[] = [];

  for (let offset = -3; offset <= 7; offset++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + offset);
    const iso = d.toISOString().split("T")[0];
    const seed = hashString(`${origin.code}-${dest.code}-${iso}`);
    const dayOfWeek = d.getDay();
    const weekendBump = dayOfWeek === 5 || dayOfWeek === 0 ? 1.12 : dayOfWeek === 2 || dayOfWeek === 3 ? 0.91 : 1.0;
    const variance = 0.88 + (seed % 26) / 100;
    const lowestFareINR = Math.round((profile.baseFareINR * cabinMult * weekendBump * variance) / 10) * 10;

    points.push({
      date: iso,
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      dayShort: d.toLocaleDateString("en-US", { weekday: "short" }),
      lowestFareINR,
      isCheapest: false,
    });
  }

  const minVal = Math.min(...points.map((p) => p.lowestFareINR));
  return points.map((p) => ({
    ...p,
    isCheapest: p.lowestFareINR === minVal,
  }));
}

export function searchGlobalFlights(params: FlightSearchParams): {
  origin: Airport;
  destination: Airport;
  itineraries: FlightItinerary[];
  calendar: DailyFarePoint[];
  fareRadarSummary: {
    cheapestINR: number;
    avgCompetitorINR: number;
    maxSavingsINR: number;
    directAvailable: boolean;
    splitTicketSavingsAvailable: boolean;
  };
} {
  const origin = findAirport(params.origin);
  const dest = findAirport(params.destination);
  const depDate = params.departureDate || new Date().toISOString().split("T")[0];
  const cabinClass = params.cabinClass || "Economy";
  const specialFare = params.specialFare || "Regular";
  const passengers = Math.max(1, params.passengers || 1);

  const profile = estimateRouteProfile(origin, dest);
  const cabinMult =
    cabinClass === "First"
      ? 3.85
      : cabinClass === "Business"
      ? 2.48
      : cabinClass === "Premium Economy"
      ? 1.48
      : 1;

  const specialDiscountRate =
    specialFare === "Student"
      ? 0.08
      : specialFare === "Armed Forces"
      ? 0.1
      : specialFare === "Senior Citizen"
      ? 0.07
      : 0;

  const routeSeed = hashString(`${origin.code}-${dest.code}-${depDate}-${cabinClass}`);

  const departureSlots = [
    "05:40",
    "07:15",
    "09:50",
    "12:25",
    "14:40",
    "17:10",
    "19:35",
    "22:15",
    "23:50",
  ];

  const itineraries: FlightItinerary[] = [];

  for (let idx = 0; idx < 9; idx++) {
    const itemSeed = hashString(`${routeSeed}-${idx}`);
    const airlineCode = profile.airlines[idx % profile.airlines.length];
    const airline = AIRLINES[airlineCode] || AIRLINES["6E"];

    const stops = idx === 0 || idx === 2 || idx === 5 ? 0 : idx === 7 ? 2 : 1;
    const isSplitTicket = stops >= 1 && (idx === 1 || idx === 4);

    const depTime = departureSlots[idx];
    const leg1Duration =
      stops === 0
        ? Math.max(65, profile.baseDurationMins + ((itemSeed % 35) - 15))
        : Math.max(70, Math.round(profile.baseDurationMins * (stops === 1 ? 0.56 : 0.38)));

    const legs = [];
    let totalDurationMins = 0;

    if (stops === 0) {
      const arr = addMinutesToTime(depTime, leg1Duration);
      totalDurationMins = leg1Duration;
      legs.push({
        flightNumber: `${airline.code}-${110 + ((itemSeed + idx * 37) % 880)}`,
        airlineCode: airline.code,
        airlineName: airline.name,
        aircraft: airline.lowCost ? "Airbus A321neo" : profile.baseDurationMins > 420 ? "Boeing 787-9 Dreamliner" : "Airbus A350-900",
        origin: origin.code,
        originCity: origin.city,
        destination: dest.code,
        destinationCity: dest.city,
        departureTime: depTime,
        arrivalTime: arr.time,
        durationMins: leg1Duration,
        terminalFrom: `T${1 + (itemSeed % 3)}`,
        terminalTo: `T${1 + ((itemSeed + 1) % 3)}`,
      });
    } else {
      const hubCandidates = profile.hubs.filter((h) => h !== origin.code && h !== dest.code);
      const hub1 = findAirport(hubCandidates[idx % Math.max(1, hubCandidates.length)] || "DXB");
      const layover1 = 65 + (itemSeed % 110);
      const arr1 = addMinutesToTime(depTime, leg1Duration);
      const dep2Base = addMinutesToTime(arr1.time, layover1);

      legs.push({
        flightNumber: `${airline.code}-${200 + (itemSeed % 750)}`,
        airlineCode: airline.code,
        airlineName: airline.name,
        aircraft: airline.lowCost ? "Airbus A320neo" : "Boeing 777-300ER",
        origin: origin.code,
        originCity: origin.city,
        destination: hub1.code,
        destinationCity: hub1.city,
        departureTime: depTime,
        arrivalTime: arr1.time,
        durationMins: leg1Duration,
        terminalFrom: "T2",
        terminalTo: "T1",
        layoverMins: layover1,
        layoverAirport: `${hub1.city} (${hub1.code})`,
      });

      const partnerCode = isSplitTicket
        ? profile.airlines[(idx + 2) % profile.airlines.length]
        : airline.code;
      const partnerAirline = AIRLINES[partnerCode] || airline;

      if (stops === 1) {
        const leg2Duration = Math.max(70, Math.round(profile.baseDurationMins * 0.54) + (itemSeed % 30));
        const arr2 = addMinutesToTime(dep2Base.time, leg2Duration);
        totalDurationMins = leg1Duration + layover1 + leg2Duration;
        legs.push({
          flightNumber: `${partnerAirline.code}-${410 + (itemSeed % 550)}`,
          airlineCode: partnerAirline.code,
          airlineName: partnerAirline.name,
          aircraft: partnerAirline.lowCost ? "Boeing 737 MAX 8" : "Airbus A350-900",
          origin: hub1.code,
          originCity: hub1.city,
          destination: dest.code,
          destinationCity: dest.city,
          departureTime: dep2Base.time,
          arrivalTime: arr2.time,
          durationMins: leg2Duration,
          terminalFrom: "T1",
          terminalTo: "T3",
        });
      } else {
        const hub2Candidates = profile.hubs.filter(
          (h) => h !== origin.code && h !== dest.code && h !== hub1.code
        );
        const hub2 = findAirport(hub2Candidates[0] || "IST");
        const leg2Duration = Math.max(75, Math.round(profile.baseDurationMins * 0.35));
        const layover2 = 75 + (itemSeed % 85);
        const arr2 = addMinutesToTime(dep2Base.time, leg2Duration);
        const dep3Base = addMinutesToTime(arr2.time, layover2);
        const leg3Duration = Math.max(85, Math.round(profile.baseDurationMins * 0.38));
        const arr3 = addMinutesToTime(dep3Base.time, leg3Duration);
        totalDurationMins = leg1Duration + layover1 + leg2Duration + layover2 + leg3Duration;

        legs.push({
          flightNumber: `${partnerAirline.code}-${510 + (itemSeed % 400)}`,
          airlineCode: partnerAirline.code,
          airlineName: partnerAirline.name,
          aircraft: "Airbus A321neo",
          origin: hub1.code,
          originCity: hub1.city,
          destination: hub2.code,
          destinationCity: hub2.city,
          departureTime: dep2Base.time,
          arrivalTime: arr2.time,
          durationMins: leg2Duration,
          layoverMins: layover2,
          layoverAirport: `${hub2.city} (${hub2.code})`,
        });
        legs.push({
          flightNumber: `${airline.code}-${610 + (itemSeed % 350)}`,
          airlineCode: airline.code,
          airlineName: airline.name,
          aircraft: "Boeing 787-8",
          origin: hub2.code,
          originCity: hub2.city,
          destination: dest.code,
          destinationCity: dest.city,
          departureTime: dep3Base.time,
          arrivalTime: arr3.time,
          durationMins: leg3Duration,
        });
      }
    }

    const totalCalc = addMinutesToTime(depTime, totalDurationMins);
    const lccFactor = airline.lowCost ? 0.89 : 1.07;
    const stopDiscount = stops === 0 ? 1.08 : stops === 1 ? 0.93 : 0.86;
    const splitBonus = isSplitTicket ? 0.92 : 1.0;
    const jitter = 0.94 + ((itemSeed % 19) / 100);

    const rawPerPaxINR =
      profile.baseFareINR *
      cabinMult *
      lccFactor *
      stopDiscount *
      splitBonus *
      jitter *
      (1 - specialDiscountRate);

    const zeroFeeBase = Math.round((rawPerPaxINR * 0.82) / 10) * 10;
    const taxes = Math.round((rawPerPaxINR * 0.18) / 10) * 10;
    const promoDiscount = idx % 2 === 0 ? Math.round((rawPerPaxINR * 0.04) / 10) * 10 : 0;
    const journeyEasyTotalPerPax = Math.max(1990, zeroFeeBase + taxes - promoDiscount);

    // Competitor pricing benchmarks (with typical OTA convenience fee markups)
    const ixigoPricePerPax = Math.round((journeyEasyTotalPerPax * (1.035 + (itemSeed % 4) * 0.01)) / 10) * 10;
    const skyscannerPricePerPax = Math.round((journeyEasyTotalPerPax * (1.045 + (itemSeed % 5) * 0.01)) / 10) * 10;
    const mmtPricePerPax = Math.round((journeyEasyTotalPerPax * (1.065 + (itemSeed % 5) * 0.01)) / 10) * 10;
    const marketAvgPerPax = Math.round((ixigoPricePerPax + skyscannerPricePerPax + mmtPricePerPax) / 3);

    const fareOptions: FlightFareOption[] = [
      {
        id: `fo-${idx}-je`,
        provider: isSplitTicket ? "JourneyEasy FareRadar Split-Save" : "JourneyEasy Zero-Fee Direct",
        providerType: isSplitTicket ? "split-saver" : "zero-fee",
        fareName: isSplitTicket ? "Smart Split-Ticket Saver" : "Zero Convenience Fee Fare",
        baseFareINR: zeroFeeBase * passengers,
        taxesINR: taxes * passengers,
        convenienceFeeINR: 0,
        promoCode: promoDiscount > 0 ? "FLYCHEAP" : undefined,
        promoDiscountINR: promoDiscount * passengers,
        totalINR: journeyEasyTotalPerPax * passengers,
        refundable: !airline.lowCost || idx % 3 === 0,
        cabinBaggage: "7 kg",
        checkInBaggage: airline.lowCost && origin.region === "India" ? "15 kg" : "25 kg",
        seatSelection: cabinClass === "Economy" ? "Paid / Free at Check-in" : "Complimentary",
        mealIncluded: !airline.lowCost || cabinClass !== "Economy",
        tag: "Lowest Price Guaranteed",
      },
      {
        id: `fo-${idx}-air`,
        provider: `${airline.name} Official`,
        providerType: "airline-direct",
        fareName: "Airline Standard Flex",
        baseFareINR: Math.round(zeroFeeBase * 1.07) * passengers,
        taxesINR: taxes * passengers,
        convenienceFeeINR: 0,
        totalINR: Math.round(journeyEasyTotalPerPax * 1.07) * passengers,
        refundable: true,
        cabinBaggage: "7 kg",
        checkInBaggage: "25 kg",
        seatSelection: "Complimentary Standard",
        mealIncluded: true,
        tag: "Free Date Change",
      },
      {
        id: `fo-${idx}-ota`,
        provider: "Global OTA Partner",
        providerType: "partner-ota",
        fareName: "Standard Web Fare",
        baseFareINR: zeroFeeBase * passengers,
        taxesINR: taxes * passengers,
        convenienceFeeINR: Math.round(journeyEasyTotalPerPax * 0.05) * passengers,
        totalINR: Math.round(journeyEasyTotalPerPax * 1.05) * passengers,
        refundable: false,
        cabinBaggage: "7 kg",
        checkInBaggage: "15 kg",
        seatSelection: "Chargeable",
        mealIncluded: false,
      },
    ];

    const co2Kg = Math.round(totalDurationMins * (stops === 0 ? 0.84 : 0.96));
    const smartScore = Math.max(
      72,
      Math.min(
        98,
        Math.round(98 - stops * 8 - (totalDurationMins - profile.baseDurationMins) / 35)
      )
    );

    const badges: string[] = [];
    if (isSplitTicket) badges.push("FareRadar Split-Save");
    if (stops === 0) badges.push("Non-Stop");
    if (promoDiscount > 0) badges.push("₹0 Convenience Fee");
    if (specialFare !== "Regular") badges.push(`${specialFare} Deal`);

    itineraries.push({
      id: `flt-${origin.code}-${dest.code}-${idx}`,
      legs,
      stops,
      totalDurationMins,
      departureTime: depTime,
      arrivalTime: totalCalc.time,
      arrivalDayOffset: totalCalc.dayOffset,
      lowestFareINR: journeyEasyTotalPerPax * passengers,
      marketAvgINR: marketAvgPerPax * passengers,
      competitorPrices: {
        ixigoINR: ixigoPricePerPax * passengers,
        skyscannerINR: skyscannerPricePerPax * passengers,
        mmtINR: mmtPricePerPax * passengers,
      },
      fareOptions,
      smartScore,
      co2Kg,
      badges,
      isSplitTicket,
      refundable: fareOptions[0].refundable,
      freeMeal: fareOptions[0].mealIncluded,
      baggageAllowance: fareOptions[0].checkInBaggage,
    });
  }

  // Mark cheapest & fastest
  const minPrice = Math.min(...itineraries.map((i) => i.lowestFareINR));
  const minDuration = Math.min(...itineraries.map((i) => i.totalDurationMins));

  const tagged = itineraries.map((it) => {
    const nextBadges = [...it.badges];
    if (it.lowestFareINR === minPrice && !nextBadges.includes("Cheapest Fare")) {
      nextBadges.unshift("Cheapest Fare");
    }
    if (it.totalDurationMins === minDuration && !nextBadges.includes("Fastest")) {
      nextBadges.push("Fastest");
    }
    return { ...it, badges: nextBadges.slice(0, 3) };
  });

  tagged.sort((a, b) => a.lowestFareINR - b.lowestFareINR);

  const calendar = generateDailyFareCalendar(origin.code, dest.code, depDate, cabinClass);
  const maxSavingsINR = Math.max(...tagged.map((i) => i.marketAvgINR - i.lowestFareINR));

  return {
    origin,
    destination: dest,
    itineraries: tagged,
    calendar,
    fareRadarSummary: {
      cheapestINR: tagged[0]?.lowestFareINR || 0,
      avgCompetitorINR: tagged[0]?.marketAvgINR || 0,
      maxSavingsINR,
      directAvailable: tagged.some((i) => i.stops === 0),
      splitTicketSavingsAvailable: tagged.some((i) => i.isSplitTicket),
    },
  };
}
