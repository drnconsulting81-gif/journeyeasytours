import type {
  BusResult,
  BusSeat,
  CabOption,
  HolidayPackage,
  HotelResult,
} from "./types";

export const POPULAR_HOTEL_CITIES = [
  { city: "Dubai", country: "UAE" },
  { city: "London", country: "United Kingdom" },
  { city: "Singapore", country: "Singapore" },
  { city: "Goa", country: "India" },
  { city: "New Delhi", country: "India" },
  { city: "Mumbai", country: "India" },
  { city: "Bangkok", country: "Thailand" },
  { city: "Bali", country: "Indonesia" },
  { city: "Paris", country: "France" },
  { city: "New York", country: "United States" },
  { city: "Tokyo", country: "Japan" },
  { city: "Malé", country: "Maldives" },
];

export const POPULAR_BUS_CITIES = [
  "New Delhi",
  "Jaipur",
  "Manali",
  "Mumbai",
  "Pune",
  "Goa",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Ahmedabad",
  "Udaipur",
  "Chandigarh",
];

function hashText(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function searchHotels(
  cityInput: string,
  guests = 2,
  liveOsmHotels: { name: string; district: string; country: string }[] = []
): HotelResult[] {
  const cleanCity = cityInput.trim() || "Dubai";
  const matched = POPULAR_HOTEL_CITIES.find((c) =>
    c.city.toLowerCase().includes(cleanCity.toLowerCase())
  );
  const city = matched ? matched.city : cleanCity;
  const country = liveOsmHotels[0]?.country || (matched ? matched.country : "Global");
  const seed = hashText(city);

  const templates: {
    suffix: string;
    neighborhood: string;
    stars: number;
    propertyType: HotelResult["propertyType"];
    baseINR: number;
    gradient: string;
    accent?: string;
    breakfast: boolean;
    freeCancel: boolean;
    amenities: string[];
  }[] = [
    {
      suffix: "Grand Horizon Suites",
      neighborhood: "City Center & Financial District",
      stars: 5,
      propertyType: "Hotel",
      baseINR: 8900,
      gradient: "from-[#05203C] to-[#0A3A66]",
      accent: "Lowest Member Rate",
      breakfast: true,
      freeCancel: true,
      amenities: ["Infinity Pool", "Airport Shuttle", "Spa", "High-Speed WiFi", "Gym"],
    },
    {
      suffix: "Royal Harbor Hotel & Spa",
      neighborhood: "Waterfront Promenade",
      stars: 5,
      propertyType: "Resort",
      baseINR: 11200,
      gradient: "from-[#0A3A66] to-[#125699]",
      accent: "Free Breakfast + Late Checkout",
      breakfast: true,
      freeCancel: true,
      amenities: ["Poolside Lounge", "Kids Club", "24h Dining", "Concierge", "WiFi"],
    },
    {
      suffix: "Central Square Boutique Stay",
      neighborhood: "Old Quarter & Heritage Walk",
      stars: 4,
      propertyType: "Boutique",
      baseINR: 4650,
      gradient: "from-[#17365D] to-[#264E86]",
      accent: "Best Value Pick",
      breakfast: true,
      freeCancel: true,
      amenities: ["Rooftop Cafe", "Workspace", "Express Check-in", "WiFi"],
    },
    {
      suffix: "Metro Express Inn",
      neighborhood: "Transit Hub & Shopping Avenue",
      stars: 3,
      propertyType: "Hotel",
      baseINR: 2890,
      gradient: "from-[#2B3A4E] to-[#3F516B]",
      accent: "Zero Hidden Fee",
      breakfast: false,
      freeCancel: true,
      amenities: ["24/7 Front Desk", "AC", "Free WiFi", "Luggage Storage"],
    },
    {
      suffix: "Crest Garden Residences",
      neighborhood: "Scenic District",
      stars: 4,
      propertyType: "Villa",
      baseINR: 7400,
      gradient: "from-[#10375C] to-[#1E5288]",
      breakfast: true,
      freeCancel: false,
      amenities: ["Private Balcony", "Kitchenette", "Parking", "Garden Patio"],
    },
    {
      suffix: "Skyline Serviced Apartments",
      neighborhood: "Midtown Arts District",
      stars: 4,
      propertyType: "Apartment",
      baseINR: 5350,
      gradient: "from-[#0F2A4A] to-[#20497A]",
      accent: "Ideal for Families",
      breakfast: false,
      freeCancel: true,
      amenities: ["Full Kitchen", "Washer/Dryer", "Fitness Studio", "Smart TV", "WiFi"],
    },
  ];

  const guestMultiplier = guests > 2 ? 1 + (guests - 2) * 0.18 : 1;

  return templates.map((tpl, idx) => {
    const liveMatch = liveOsmHotels[idx];
    const jitter = 0.92 + ((seed + idx * 17) % 18) / 100;
    const pricePerNightINR = Math.round((tpl.baseINR * jitter * guestMultiplier) / 10) * 10;
    const mmtINR = Math.round((pricePerNightINR * 1.09) / 10) * 10;
    const bookingINR = Math.round((pricePerNightINR * 1.07) / 10) * 10;
    const marketAvgINR = Math.round((mmtINR + bookingINR) / 2);

    return {
      id: `htl-${city.toLowerCase().replace(/\s+/g, "-")}-${idx}`,
      name: liveMatch ? liveMatch.name : `${city} ${tpl.suffix}`,
      city,
      country,
      neighborhood: liveMatch ? liveMatch.district : tpl.neighborhood,
      stars: tpl.stars,
      rating: Number((4.2 + ((seed + idx) % 7) * 0.1).toFixed(1)),
      reviewCount: 240 + ((seed + idx * 91) % 1850),
      propertyType: tpl.propertyType,
      pricePerNightINR,
      marketAvgINR,
      competitorPrices: { mmtINR, bookingINR },
      freeCancellation: tpl.freeCancel,
      breakfastIncluded: tpl.breakfast,
      amenities: tpl.amenities,
      imageGradient: tpl.gradient,
      accentTag: liveMatch ? "Live OSM Verified Stay" : tpl.accent,
      distanceToCenterKm: Number((0.8 + idx * 1.1).toFixed(1)),
      roomsLeft: 2 + ((seed + idx) % 5),
      roomTypes: [
        {
          id: `rm-${idx}-std`,
          name: "Deluxe Queen Room",
          beds: "1 Queen Bed",
          sizeSqFt: 290,
          pricePerNightINR,
          perks: tpl.breakfast ? ["Breakfast Included", "Free WiFi"] : ["Free WiFi", "City View"],
        },
        {
          id: `rm-${idx}-exec`,
          name: "Executive King Suite",
          beds: "1 King Bed + Lounge",
          sizeSqFt: 460,
          pricePerNightINR: Math.round((pricePerNightINR * 1.32) / 10) * 10,
          perks: ["Breakfast + Airport Drop", "Late Checkout 2 PM", "Lounge Access"],
        },
      ],
    };
  });
}

export function searchCabs(params: {
  tripMode: "hire" | "airport" | "outstation";
  from: string;
  to: string;
  liveDistanceKm?: number;
  rentalDays?: number;
}): CabOption[] {
  const seed = hashText(`${params.tripMode}-${params.from}-${params.to}`);
  const estimatedKm =
    params.liveDistanceKm ||
    (params.tripMode === "airport"
      ? 24 + (seed % 18)
      : params.tripMode === "hire"
      ? 120 * Math.max(1, params.rentalDays || 2)
      : 145 + (seed % 180));

  const configs: {
    category: CabOption["category"];
    models: string;
    seats: number;
    bags: number;
    base: number;
    perKm: number;
    fuel: string;
    features: string[];
  }[] = [
    {
      category: "Hatchback",
      models: "Swift, i20, Tiago or similar",
      seats: 4,
      bags: 2,
      base: 299,
      perKm: 11.5,
      fuel: "Petrol / CNG",
      features: ["AC Vehicle", "Free Cancellation", "Unlimited Support"],
    },
    {
      category: "Sedan",
      models: "Dzire, Honda City, Etios or similar",
      seats: 4,
      bags: 3,
      base: 420,
      perKm: 13.5,
      fuel: "Petrol / CNG",
      features: ["Spacious Boot", "AC Vehicle", "Free 45-min Wait"],
    },
    {
      category: "SUV",
      models: "Innova Crysta, Ertiga, Marazzo",
      seats: 6,
      bags: 5,
      base: 690,
      perKm: 18.5,
      fuel: "Diesel",
      features: ["6-Seater Comfort", "Highway Permit Included", "Free Cancellation"],
    },
    {
      category: "Luxury",
      models: "Toyota Camry, Mercedes E-Class, BMW 3",
      seats: 4,
      bags: 3,
      base: 1890,
      perKm: 36,
      fuel: "Hybrid / Petrol",
      features: ["Chauffeur / Self-Drive", "WiFi & Water", "Flight Tracking"],
    },
  ];

  return configs.map((c, idx) => {
    const raw =
      params.tripMode === "hire"
        ? (c.base * 4.5 + 950 * (idx + 1)) * Math.max(1, params.rentalDays || 2)
        : c.base + estimatedKm * c.perKm;
    const totalINR = Math.round(raw / 10) * 10;
    const marketAvgINR = Math.round((totalINR * 1.12) / 10) * 10;

    return {
      id: `cab-${params.tripMode}-${idx}`,
      category: c.category,
      modelExamples: c.models,
      seats: c.seats,
      bags: c.bags,
      ac: true,
      baseFareINR: c.base,
      perKmINR: c.perKm,
      estimatedKm,
      totalINR,
      marketAvgINR,
      driverRating: Number((4.6 + ((seed + idx) % 4) * 0.1).toFixed(1)),
      cancellationPolicy: "Free cancellation up to 1 hr before pickup",
      features: c.features,
      fuelType: c.fuel,
      waitTimeMins: 4 + ((seed + idx) % 6),
    };
  });
}

function buildBusSeatMap(
  busIdx: number,
  seed: number,
  basePriceINR: number,
  sleeper: boolean,
  seater: boolean
): BusSeat[] {
  const seats: BusSeat[] = [];
  const decks: ("lower" | "upper")[] = sleeper ? ["lower", "upper"] : ["lower"];

  for (const deck of decks) {
    const rows = 6;
    for (let r = 1; r <= rows; r++) {
      const sides: ("left-window" | "left-aisle" | "right-single")[] = [
        "left-window",
        "left-aisle",
        "right-single",
      ];
      for (const side of sides) {
        const prefix = deck === "lower" ? "L" : "U";
        const colCode =
          side === "left-window" ? "A" : side === "left-aisle" ? "B" : "C";
        const label = `${prefix}${r}${colCode}`;
        const seatHash = (seed + busIdx * 31 + r * 17 + colCode.charCodeAt(0)) % 19;
        const status: BusSeat["status"] =
          seatHash < 4 ? "booked" : seatHash === 5 || seatHash === 6 ? "ladies" : "available";

        const kind: BusSeat["kind"] =
          deck === "upper"
            ? "sleeper"
            : sleeper && !seater
            ? "sleeper"
            : seater && !sleeper
            ? "seater"
            : r <= 2
            ? "seater"
            : "sleeper";

        const priceAdj =
          side === "right-single" ? 80 : deck === "lower" ? 40 : 0;

        seats.push({
          id: `${busIdx}-${label}`,
          label,
          deck,
          row: r,
          side,
          kind,
          status,
          priceINR: Math.round((basePriceINR + priceAdj) / 10) * 10,
        });
      }
    }
  }
  return seats;
}

export function searchBuses(
  originCity: string,
  destinationCity: string,
  liveRoute?: { distanceKm: number; durationMins: number; source: string } | null
): BusResult[] {
  const from = originCity.trim() || "New Delhi";
  const to = destinationCity.trim() || "Jaipur";
  const seed = hashText(`${from}-${to}`);
  const distanceKm = liveRoute?.distanceKm || 280 + (seed % 260);
  const baseDurMins = liveRoute?.durationMins || Math.round((distanceKm / 55) * 60);

  const operators = [
    { name: "Zingbus Maxx Electric", type: "Volvo 9600 Multi-Axle A/C Sleeper (2+1)", ac: true, sleeper: true, seater: false, dep: "21:30", basePerKm: 3.1, primo: true },
    { name: "NueGo Smart EV Coach", type: "A/C Seater Electric Lounge (2+1)", ac: true, sleeper: false, seater: true, dep: "06:45", basePerKm: 1.9, primo: true },
    { name: "IntrCity SmartBus", type: "Bharat Benz A/C Sleeper + Seater (2+1)", ac: true, sleeper: true, seater: true, dep: "22:45", basePerKm: 2.6, primo: true },
    { name: "VRL Travels", type: "Scania A/C Semi-Sleeper (2+1)", ac: true, sleeper: false, seater: true, dep: "15:15", basePerKm: 2.1, primo: false },
    { name: "Hans Express", type: "Non-A/C Deluxe Sleeper / Seater", ac: false, sleeper: true, seater: true, dep: "23:10", basePerKm: 1.5, primo: false },
    { name: "FlixBus Global Partner", type: "Mercedes A/C Express Seater", ac: true, sleeper: false, seater: true, dep: "09:20", basePerKm: 2.0, primo: true },
  ];

  return operators.map((op, idx) => {
    const durMins = Math.max(90, baseDurMins + idx * 15);
    const [dh, dm] = op.dep.split(":").map(Number);
    const arrTotal = (dh * 60 + dm + durMins) % 1440;
    const arrStr = `${Math.floor(arrTotal / 60)
      .toString()
      .padStart(2, "0")}:${(arrTotal % 60).toString().padStart(2, "0")}`;
    const durText = `${Math.floor(durMins / 60)}h ${(durMins % 60)
      .toString()
      .padStart(2, "0")}m`;

    const rawPrice = Math.max(380, distanceKm * op.basePerKm);
    const priceINR = Math.round((rawPrice * (0.94 + ((seed + idx * 13) % 14) / 100)) / 10) * 10;
    const marketAvgINR = Math.round((priceINR * 1.11) / 10) * 10;
    const seatMap = buildBusSeatMap(idx, seed, priceINR, op.sleeper, op.seater);
    const availableCount = seatMap.filter((s) => s.status !== "booked").length;

    return {
      id: `bus-${idx}`,
      operator: op.name,
      busType: op.type,
      ac: op.ac,
      sleeper: op.sleeper,
      seater: op.seater,
      originCity: from,
      destinationCity: to,
      departureTime: op.dep,
      arrivalTime: arrStr,
      durationText: durText,
      distanceKm,
      dataSource: liveRoute?.source || "Regional Schedule",
      rating: Number((4.1 + ((seed + idx) % 8) * 0.1).toFixed(1)),
      reviewCount: 180 + ((seed + idx * 71) % 1420),
      priceINR,
      marketAvgINR,
      seatsAvailable: availableCount,
      totalSeats: seatMap.length,
      liveTracking: op.primo || idx % 2 === 0,
      boardingPoints: [
        { time: op.dep, point: `${from} Central ISBT`, landmark: "Main Departure Bay 4" },
        { time: op.dep, point: `${from} City Metro Gate 2`, landmark: "Opposite Metro Pillar 18" },
        { time: op.dep, point: `${from} Highway Bypass`, landmark: "Expressway Toll Plaza" },
      ],
      droppingPoints: [
        { time: arrStr, point: `${to} Central Terminal`, landmark: "Platform 1 Arrival" },
        { time: arrStr, point: `${to} Railway Junction`, landmark: "East Gate Exit" },
        { time: arrStr, point: `${to} Airport Link`, landmark: "City Shuttle Stop" },
      ],
      amenities: op.ac
        ? ["Live GPS", "Charging Point", "Water Bottle", "Blanket", "CCTV"]
        : ["Live GPS", "Reading Light", "Charging Point"],
      primo: op.primo,
      seatMap,
    };
  });
}

export const HOLIDAY_PACKAGES: HolidayPackage[] = [
  {
    id: "pkg-bali-escape",
    slug: "bali-tropical-escape",
    title: "Bali Tropical Villas & Ubud Retreat",
    destination: "Bali",
    country: "Indonesia",
    region: "International",
    category: "Honeymoon",
    nights: 5,
    days: 6,
    pricePerPersonINR: 42999,
    originalPriceINR: 56500,
    rating: 4.9,
    reviewsCount: 612,
    badge: "Bestseller · Visa on Arrival",
    flightsIncluded: true,
    hotelCategory: "4★ Private Pool Villa + Beach Resort",
    bestMonths: "Apr – Oct",
    themeColors: "from-teal-600 via-emerald-600 to-cyan-700",
    highlights: [
      "2 nights in Ubud Jungle Pool Villa + 3 nights in Seminyak Beachfront",
      "Nusa Penida Kelingking Cliff island day tour with lunch",
      "Floating breakfast, Bali Swing & Tanah Lot sunset temple",
      "Return international flights + private airport transfers",
    ],
    inclusions: ["Return Flights", "4★/5★ Stays", "Daily Breakfast", "Private Cabs", "Sightseeing"],
    itinerarySummary: [
      { day: 1, title: "Arrival in Denpasar & Ubud Check-in", summary: "Private chauffeur pickup and evening leisure in Ubud." },
      { day: 2, title: "Tegallalang Rice Terrace & Kintamani", summary: "Volcano viewpoint, coffee plantation, and Bali Swing." },
      { day: 3, title: "Nusa Penida Full-Day Island Cruise", summary: "Fast boat transfer to Kelingking Beach & Angel's Billabong." },
      { day: 4, title: "Transfer to Seminyak & Uluwatu Sunset", summary: "Beach club afternoon & Kecak Fire Dance." },
      { day: 5, title: "Water Sports at Tanjung Benoa", summary: "Parasailing, banana boat, or optional Balinese spa." },
      { day: 6, title: "Souvenir Market & Departure", summary: "Private drop to Ngurah Rai International Airport." },
    ],
  },
  {
    id: "pkg-swiss-paris",
    slug: "swiss-alps-paris-magic",
    title: "Swiss Alps, Mt. Titlis & Paris Classic",
    destination: "Zurich, Lucerne & Paris",
    country: "Switzerland & France",
    region: "International",
    category: "Luxury",
    nights: 7,
    days: 8,
    pricePerPersonINR: 138500,
    originalPriceINR: 169000,
    rating: 4.8,
    reviewsCount: 389,
    badge: "Includes Eurail Pass",
    flightsIncluded: true,
    hotelCategory: "4★ Central European Hotels",
    bestMonths: "May – Sep, Dec",
    themeColors: "from-sky-700 via-blue-800 to-indigo-900",
    highlights: [
      "Eiffel Tower 2nd Level entry & Seine River evening cruise",
      "Mt. Titlis Rotair revolving cable car & Glacier Cave",
      "Scenic GoldenPass train through Interlaken & Lucerne",
      "Schengen visa assistance & multi-city flight itinerary",
    ],
    inclusions: ["Return Flights", "Swiss & Eurail Pass", "Daily Breakfast", "4★ Hotels", "Visa Support"],
    itinerarySummary: [
      { day: 1, title: "Arrive in Paris", summary: "Transfer to hotel and evening Champs-Élysées walk." },
      { day: 2, title: "Paris Landmarks & Seine Cruise", summary: "Eiffel Tower, Louvre exterior, and evening boat cruise." },
      { day: 3, title: "TGV High-Speed Train to Zurich", summary: "Cross into Switzerland and stroll Lake Zurich." },
      { day: 4, title: "Lucerne & Mt. Titlis Excursion", summary: "Ice Flyer chairlift and Cliff Walk at 3,020m." },
      { day: 5, title: "Interlaken & Grindelwald", summary: "Alpine lakes and optional Jungfraujoch Top of Europe." },
      { day: 6, title: "Rhine Falls & Swiss Watch Country", summary: "Europe's largest waterfall & chocolate tasting." },
      { day: 7, title: "Free Day for Shopping & Cafes", summary: "Explore Bahnhofstrasse or nearby Bern." },
      { day: 8, title: "Departure from Zurich", summary: "Airport transfer for flight home." },
    ],
  },
  {
    id: "pkg-dubai-luxury",
    slug: "dubai-skyline-desert",
    title: "Dubai Skyline, Burj Khalifa & Desert Safari",
    destination: "Dubai & Abu Dhabi",
    country: "UAE",
    region: "International",
    category: "Family",
    nights: 4,
    days: 5,
    pricePerPersonINR: 38900,
    originalPriceINR: 49000,
    rating: 4.8,
    reviewsCount: 845,
    badge: "Cheapest Air+Hotel Bundle",
    flightsIncluded: true,
    hotelCategory: "4★ Downtown / Marina Hotel",
    bestMonths: "Oct – Apr",
    themeColors: "from-amber-600 via-orange-600 to-rose-700",
    highlights: [
      "Burj Khalifa 124th/125th Floor + Dubai Fountain show",
      "Premium Red Dunes 4x4 Desert Safari with BBQ dinner",
      "Marina Dhow Dinner Cruise & Museum of the Future photo stop",
      "Abu Dhabi Grand Mosque & Ferrari World optional add-on",
    ],
    inclusions: ["Return Flights", "UAE Tourist Visa", "4★ Hotel", "Breakfast", "Airport Transfers"],
    itinerarySummary: [
      { day: 1, title: "Arrive Dubai & Marina Dhow Cruise", summary: "Airport meet & greet and evening buffet cruise." },
      { day: 2, title: "City Tour & Burj Khalifa At The Top", summary: "Palm Jumeirah, Burj Al Arab view, and Dubai Mall." },
      { day: 3, title: "Evening Red Dunes Desert Safari", summary: "Dune bashing, camel ride, tanoura show, and BBQ." },
      { day: 4, title: "Abu Dhabi Heritage & Yas Island", summary: "Sheikh Zayed Grand Mosque guided visit." },
      { day: 5, title: "Gold Souk & Departure", summary: "Morning shopping and airport drop." },
    ],
  },
  {
    id: "pkg-kashmir-paradise",
    slug: "kashmir-gulmarg-pahalgam",
    title: "Kashmir Paradise: Srinagar, Gulmarg & Pahalgam",
    destination: "Srinagar, Gulmarg & Pahalgam",
    country: "India",
    region: "Domestic",
    category: "Family",
    nights: 5,
    days: 6,
    pricePerPersonINR: 21499,
    originalPriceINR: 28900,
    rating: 4.9,
    reviewsCount: 730,
    badge: "Top Domestic Pick",
    flightsIncluded: false,
    hotelCategory: "4★ Heritage Houseboat + Mountain Resorts",
    bestMonths: "Year-Round",
    themeColors: "from-emerald-700 via-teal-700 to-sky-800",
    highlights: [
      "1 night luxury Dal Lake Houseboat + 1-hour private Shikara ride",
      "Gulmarg Gondola Phase 1 & 2 snow plateau experience",
      "Pahalgam Betaab Valley, Aru Valley & Lidder River walk",
      "Private Innova / Sedan with local driver-guide",
    ],
    inclusions: ["Houseboat + Hotels", "Breakfast & Dinner", "Private SUV/Sedan", "Shikara Ride"],
    itinerarySummary: [
      { day: 1, title: "Srinagar Arrival & Dal Lake Shikara", summary: "Check into houseboat and sunset Shikara ride." },
      { day: 2, title: "Mughal Gardens & Sonmarg Day Trip", summary: "Nishat Bagh, Shalimar Bagh, or Thajiwas Glacier." },
      { day: 3, title: "Gulmarg Gondola & Meadow Walk", summary: "Cable car ride to Apharwat slopes." },
      { day: 4, title: "Drive to Pahalgam via Pampore", summary: "Saffron fields and Lidder riverside resort check-in." },
      { day: 5, title: "Betaab & Aru Valley Exploration", summary: "Pine forests, pony trails, and local bazaar." },
      { day: 6, title: "Return to Srinagar Airport", summary: "Drop at SXR airport with memories." },
    ],
  },
  {
    id: "pkg-maldives-overwater",
    slug: "maldives-overwater-bliss",
    title: "Maldives Overwater Villa All-Inclusive",
    destination: "South Malé Atoll",
    country: "Maldives",
    region: "International",
    category: "Beach",
    nights: 4,
    days: 5,
    pricePerPersonINR: 79900,
    originalPriceINR: 102000,
    rating: 4.9,
    reviewsCount: 418,
    badge: "Free Speedboat Transfer",
    flightsIncluded: true,
    hotelCategory: "5★ Overwater & Beach Pool Villa",
    bestMonths: "Nov – Apr",
    themeColors: "from-cyan-500 via-sky-600 to-blue-700",
    highlights: [
      "Split stay: 2 nights Beach Villa + 2 nights Overwater Villa",
      "All-inclusive meals, sunset dolphin cruise & snorkeling gear",
      "Roundtrip speedboat transfer from Velana Intl Airport",
      "Complimentary floating breakfast for honeymooners",
    ],
    inclusions: ["Return Flights", "5★ Water Villa", "All Meals", "Speedboat Transfers", "Water Sports"],
    itinerarySummary: [
      { day: 1, title: "Arrival at Malé & Speedboat to Resort", summary: "Welcome drink and check-in to Beach Villa." },
      { day: 2, title: "House Reef Snorkeling & Kayak", summary: "Explore coral gardens and marine life." },
      { day: 3, title: "Upgrade to Overwater Villa", summary: "Direct lagoon access & sunset dolphin cruise." },
      { day: 4, title: "Spa, Sandbank Picnic & Candlelight", summary: "Private lagoon relaxation." },
      { day: 5, title: "Speedboat to Malé Airport", summary: "Return flight connection." },
    ],
  },
  {
    id: "pkg-thailand-visa-free",
    slug: "thailand-phuket-krabi-bangkok",
    title: "Thailand Island Hopper: Phuket, Krabi & Phi Phi",
    destination: "Phuket & Krabi",
    country: "Thailand",
    region: "International",
    category: "Visa-Free",
    nights: 5,
    days: 6,
    pricePerPersonINR: 31999,
    originalPriceINR: 41500,
    rating: 4.7,
    reviewsCount: 920,
    badge: "Visa-Free · Flash Deal",
    flightsIncluded: true,
    hotelCategory: "4★ Beachside Resorts",
    bestMonths: "Nov – Apr",
    themeColors: "from-teal-500 via-cyan-600 to-blue-600",
    highlights: [
      "Phi Phi Islands & Maya Bay speedboat tour with buffet lunch",
      "Krabi 4-Island Emerald Lagoon & Railay Beach longtail boat",
      "Phuket Old Town, Big Buddha & Patong night market",
      "Return flights + ferry transfers between Phuket & Krabi",
    ],
    inclusions: ["Return Flights", "4★ Resorts", "Breakfast", "Island Tours", "Transfers"],
    itinerarySummary: [
      { day: 1, title: "Arrive Phuket", summary: "Hotel check-in and Patong Beach walk." },
      { day: 2, title: "Phi Phi & Maya Bay Speedboat", summary: "Snorkeling at Pileh Lagoon and Monkey Beach." },
      { day: 3, title: "Phuket City Tour & Big Buddha", summary: "Scenic viewpoints and Old Phuket cafes." },
      { day: 4, title: "Ferry to Krabi & Ao Nang", summary: "Relax along limestone cliffs." },
      { day: 5, title: "Krabi 4-Island Tour", summary: "Poda Island, Chicken Island & Phra Nang Cave." },
      { day: 6, title: "Departure from Krabi/Phuket", summary: "Airport transfer for flight home." },
    ],
  },
  {
    id: "pkg-japan-explorer",
    slug: "japan-tokyo-kyoto-mt-fuji",
    title: "Japan Golden Route: Tokyo, Mt. Fuji & Kyoto",
    destination: "Tokyo, Hakone & Kyoto",
    country: "Japan",
    region: "International",
    category: "Adventure",
    nights: 6,
    days: 7,
    pricePerPersonINR: 124900,
    originalPriceINR: 148000,
    rating: 4.9,
    reviewsCount: 274,
    badge: "Shinkansen Bullet Train",
    flightsIncluded: true,
    hotelCategory: "4★ Boutique City Hotels",
    bestMonths: "Mar – May, Oct – Nov",
    themeColors: "from-rose-600 via-pink-700 to-indigo-800",
    highlights: [
      "Shinkansen bullet train ride from Tokyo to Kyoto",
      "Mt. Fuji 5th Station, Lake Ashi cruise & Owakudani ropeway",
      "Fushimi Inari Shrine, Arashiyama Bamboo Grove & Shibuya Sky",
      "Suica transit card + teamLab Planets tickets included",
    ],
    inclusions: ["Return Flights", "Bullet Train", "4★ Hotels", "Breakfast", "Attraction Passes"],
    itinerarySummary: [
      { day: 1, title: "Arrive Tokyo Haneda/Narita", summary: "Airport limousine transfer and Shinjuku evening." },
      { day: 2, title: "Tokyo Asakusa, teamLab & Shibuya", summary: "Senso-ji Temple and Shibuya Crossing." },
      { day: 3, title: "Mt. Fuji & Hakone Day Tour", summary: "Lake Ashi cruise and volcanic valley." },
      { day: 4, title: "Bullet Train to Kyoto", summary: "Check in and walk historic Gion district." },
      { day: 5, title: "Kyoto Temples & Bamboo Grove", summary: "Fushimi Inari, Kinkaku-ji Golden Pavilion." },
      { day: 6, title: "Nara Deer Park & Osaka Street Food", summary: "Todai-ji Temple and Dotonbori evening." },
      { day: 7, title: "Departure from Kansai / Tokyo", summary: "Airport transfer." },
    ],
  },
  {
    id: "pkg-ladakh-expedition",
    slug: "ladakh-leh-nubra-pangong",
    title: "Ladakh High-Pass Expedition: Leh, Nubra & Pangong",
    destination: "Leh, Nubra Valley & Pangong",
    country: "India",
    region: "Domestic",
    category: "Adventure",
    nights: 5,
    days: 6,
    pricePerPersonINR: 24999,
    originalPriceINR: 33500,
    rating: 4.8,
    reviewsCount: 519,
    badge: "Guaranteed Departure",
    flightsIncluded: false,
    hotelCategory: "3★/4★ Boutique Camps & Hotels",
    bestMonths: "May – Sep",
    themeColors: "from-indigo-700 via-blue-700 to-cyan-600",
    highlights: [
      "Drive across Khardung La Pass (17,982 ft) into Nubra Valley",
      "Glamping beside crystal-blue Pangong Tso Lake",
      "Double-humped Bactrian camel safari at Hunder Sand Dunes",
      "Oxygen cylinder, inner line permits & SUV included",
    ],
    inclusions: ["Hotels & Luxury Camps", "Breakfast & Dinner", "Private SUV", "Permits & Oxygen"],
    itinerarySummary: [
      { day: 1, title: "Arrive Leh & Acclimatization", summary: "Rest and evening stroll at Leh Market." },
      { day: 2, title: "Sham Valley & Magnetic Hill", summary: "Hall of Fame, Sangam confluence, and Gurudwara Pathar Sahib." },
      { day: 3, title: "Khardung La to Nubra Valley", summary: "Diskit Monastery & Hunder dunes." },
      { day: 4, title: "Shyok Route to Pangong Tso", summary: "Scenic river drive to lakefront camp." },
      { day: 5, title: "Chang La Pass back to Leh", summary: "Thiksey Monastery & Rancho School." },
      { day: 6, title: "Departure from Leh Airport", summary: "Morning airport transfer." },
    ],
  },
];
