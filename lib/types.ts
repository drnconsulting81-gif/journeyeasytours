export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "AED" | "SGD";

export type TravelVertical = "flights" | "hotels" | "cabs" | "buses" | "holidays";

export type TripType = "one-way" | "round-trip" | "multi-city";

export interface MultiCityLegInput {
  id: string;
  origin: string;
  destination: string;
  departureDate: string;
}

export type CabinClass = "Economy" | "Premium Economy" | "Business" | "First";

export type SpecialFareType =
  | "Regular"
  | "Student"
  | "Armed Forces"
  | "Senior Citizen";

export interface Airport {
  code: string;
  city: string;
  country: string;
  name: string;
  region:
    | "India"
    | "Middle East"
    | "Europe"
    | "North America"
    | "Asia Pacific"
    | "Africa"
    | "South America";
  popular?: boolean;
}

export interface AirlineInfo {
  code: string;
  name: string;
  alliance?: string;
  lowCost: boolean;
  color: string;
}

export interface FlightLeg {
  flightNumber: string;
  airlineCode: string;
  airlineName: string;
  aircraft: string;
  origin: string;
  originCity: string;
  destination: string;
  destinationCity: string;
  departureTime: string;
  arrivalTime: string;
  durationMins: number;
  terminalFrom?: string;
  terminalTo?: string;
  layoverMins?: number;
  layoverAirport?: string;
}

export interface FlightFareOption {
  id: string;
  provider: string;
  providerType: "zero-fee" | "airline-direct" | "split-saver" | "partner-ota";
  fareName: string;
  baseFareINR: number;
  taxesINR: number;
  convenienceFeeINR: number;
  promoCode?: string;
  promoDiscountINR?: number;
  totalINR: number;
  refundable: boolean;
  cabinBaggage: string;
  checkInBaggage: string;
  seatSelection: string;
  mealIncluded: boolean;
  tag?: string;
}

export interface FlightItinerary {
  id: string;
  legs: FlightLeg[];
  stops: number;
  totalDurationMins: number;
  departureTime: string;
  arrivalTime: string;
  arrivalDayOffset: number;
  lowestFareINR: number;
  marketAvgINR: number;
  competitorPrices: {
    ixigoINR: number;
    skyscannerINR: number;
    mmtINR: number;
  };
  fareOptions: FlightFareOption[];
  smartScore: number;
  co2Kg: number;
  badges: string[];
  isSplitTicket: boolean;
  refundable: boolean;
  freeMeal: boolean;
  baggageAllowance: string;
}

export interface DailyFarePoint {
  date: string;
  label: string;
  dayShort: string;
  lowestFareINR: number;
  isCheapest: boolean;
}

export interface HotelRoomType {
  id: string;
  name: string;
  beds: string;
  sizeSqFt: number;
  pricePerNightINR: number;
  perks: string[];
}

export interface HotelResult {
  id: string;
  name: string;
  city: string;
  country: string;
  neighborhood: string;
  stars: number;
  rating: number;
  reviewCount: number;
  propertyType: "Hotel" | "Resort" | "Boutique" | "Villa" | "Apartment";
  pricePerNightINR: number;
  marketAvgINR: number;
  competitorPrices: {
    mmtINR: number;
    bookingINR: number;
  };
  freeCancellation: boolean;
  breakfastIncluded: boolean;
  amenities: string[];
  imageGradient: string;
  accentTag?: string;
  distanceToCenterKm: number;
  roomsLeft: number;
  roomTypes: HotelRoomType[];
}

export interface CabOption {
  id: string;
  category: "Hatchback" | "Sedan" | "SUV" | "Luxury";
  modelExamples: string;
  seats: number;
  bags: number;
  ac: boolean;
  baseFareINR: number;
  perKmINR: number;
  estimatedKm: number;
  totalINR: number;
  marketAvgINR: number;
  driverRating: number;
  cancellationPolicy: string;
  features: string[];
  fuelType: string;
  waitTimeMins: number;
}

export interface BusSeat {
  id: string;
  label: string;
  deck: "lower" | "upper";
  row: number;
  side: "left-window" | "left-aisle" | "right-single";
  kind: "sleeper" | "seater";
  status: "available" | "booked" | "ladies";
  priceINR: number;
}

export interface BusResult {
  id: string;
  operator: string;
  busType: string;
  ac: boolean;
  sleeper: boolean;
  seater: boolean;
  originCity: string;
  destinationCity: string;
  departureTime: string;
  arrivalTime: string;
  durationText: string;
  distanceKm?: number;
  dataSource?: string;
  rating: number;
  reviewCount: number;
  priceINR: number;
  marketAvgINR: number;
  seatsAvailable: number;
  totalSeats: number;
  liveTracking: boolean;
  boardingPoints: { time: string; point: string; landmark: string }[];
  droppingPoints: { time: string; point: string; landmark: string }[];
  amenities: string[];
  primo: boolean;
  seatMap: BusSeat[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  provider: "google" | "email";
  avatarInitials: string;
  createdAt: string;
}

export interface HolidayPackage {
  id: string;
  slug: string;
  title: string;
  destination: string;
  country: string;
  region: "Domestic" | "International";
  category: "Honeymoon" | "Family" | "Adventure" | "Luxury" | "Visa-Free" | "Beach";
  nights: number;
  days: number;
  pricePerPersonINR: number;
  originalPriceINR: number;
  rating: number;
  reviewsCount: number;
  highlights: string[];
  inclusions: string[];
  itinerarySummary: {
    day: number;
    title: string;
    summary: string;
  }[];
  bestMonths: string;
  hotelCategory: string;
  flightsIncluded: boolean;
  themeColors: string;
  badge?: string;
}

export interface HolidayInquiryPayload {
  packageId: string;
  packageTitle: string;
  destination: string;
  fullName: string;
  email: string;
  phone: string;
  departureCity: string;
  travelDate: string;
  adults: number;
  children: number;
  hotelPreference: string;
  budgetPerPerson: string;
  specialRequests: string;
}

export interface HolidayInquiryRecord extends HolidayInquiryPayload {
  id: string;
  referenceNumber: string;
  createdAt: string;
  status: "Received";
}
