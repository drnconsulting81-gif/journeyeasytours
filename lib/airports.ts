import type { AirlineInfo, Airport } from "./types";

export const GLOBAL_AIRPORTS: Airport[] = [
  // India
  { code: "DEL", city: "New Delhi", country: "India", name: "Indira Gandhi International", region: "India", popular: true },
  { code: "BOM", city: "Mumbai", country: "India", name: "Chhatrapati Shivaji Maharaj Intl", region: "India", popular: true },
  { code: "BLR", city: "Bengaluru", country: "India", name: "Kempegowda International", region: "India", popular: true },
  { code: "MAA", city: "Chennai", country: "India", name: "Chennai International", region: "India" },
  { code: "HYD", city: "Hyderabad", country: "India", name: "Rajiv Gandhi International", region: "India", popular: true },
  { code: "CCU", city: "Kolkata", country: "India", name: "Netaji Subhas Chandra Bose Intl", region: "India" },
  { code: "GOI", city: "Goa", country: "India", name: "Dabolim / Mopa International", region: "India", popular: true },
  { code: "AMD", city: "Ahmedabad", country: "India", name: "Sardar Vallabhbhai Patel Intl", region: "India" },
  { code: "COK", city: "Kochi", country: "India", name: "Cochin International", region: "India" },
  { code: "PNQ", city: "Pune", country: "India", name: "Pune Airport", region: "India" },
  { code: "JAI", city: "Jaipur", country: "India", name: "Jaipur International", region: "India" },
  { code: "SXR", city: "Srinagar", country: "India", name: "Sheikh ul-Alam International", region: "India" },

  // Middle East
  { code: "DXB", city: "Dubai", country: "UAE", name: "Dubai International", region: "Middle East", popular: true },
  { code: "AUH", city: "Abu Dhabi", country: "UAE", name: "Zayed International", region: "Middle East" },
  { code: "DOH", city: "Doha", country: "Qatar", name: "Hamad International", region: "Middle East", popular: true },
  { code: "RUH", city: "Riyadh", country: "Saudi Arabia", name: "King Khalid International", region: "Middle East" },
  { code: "JED", city: "Jeddah", country: "Saudi Arabia", name: "King Abdulaziz International", region: "Middle East" },
  { code: "MCT", city: "Muscat", country: "Oman", name: "Muscat International", region: "Middle East" },

  // Europe
  { code: "LHR", city: "London", country: "United Kingdom", name: "London Heathrow", region: "Europe", popular: true },
  { code: "LGW", city: "London", country: "United Kingdom", name: "London Gatwick", region: "Europe" },
  { code: "STN", city: "London", country: "United Kingdom", name: "London Stansted", region: "Europe" },
  { code: "DUB", city: "Dublin", country: "Ireland", name: "Dublin Airport", region: "Europe" },
  { code: "CDG", city: "Paris", country: "France", name: "Charles de Gaulle", region: "Europe", popular: true },
  { code: "FRA", city: "Frankfurt", country: "Germany", name: "Frankfurt Airport", region: "Europe" },
  { code: "MUC", city: "Munich", country: "Germany", name: "Munich International", region: "Europe" },
  { code: "AMS", city: "Amsterdam", country: "Netherlands", name: "Amsterdam Schiphol", region: "Europe", popular: true },
  { code: "ZRH", city: "Zurich", country: "Switzerland", name: "Zurich Airport", region: "Europe" },
  { code: "FCO", city: "Rome", country: "Italy", name: "Leonardo da Vinci–Fiumicino", region: "Europe" },
  { code: "MXP", city: "Milan", country: "Italy", name: "Milan Malpensa", region: "Europe" },
  { code: "MAD", city: "Madrid", country: "Spain", name: "Adolfo Suárez Madrid–Barajas", region: "Europe" },
  { code: "BCN", city: "Barcelona", country: "Spain", name: "Josep Tarradellas Barcelona-El Prat", region: "Europe" },
  { code: "IST", city: "Istanbul", country: "Turkey", name: "Istanbul Airport", region: "Europe", popular: true },
  { code: "VIE", city: "Vienna", country: "Austria", name: "Vienna International", region: "Europe" },

  // North America
  { code: "JFK", city: "New York", country: "United States", name: "John F. Kennedy International", region: "North America", popular: true },
  { code: "EWR", city: "Newark", country: "United States", name: "Newark Liberty International", region: "North America" },
  { code: "SFO", city: "San Francisco", country: "United States", name: "San Francisco International", region: "North America", popular: true },
  { code: "LAX", city: "Los Angeles", country: "United States", name: "Los Angeles International", region: "North America" },
  { code: "ORD", city: "Chicago", country: "United States", name: "O'Hare International", region: "North America" },
  { code: "IAD", city: "Washington, D.C.", country: "United States", name: "Washington Dulles Intl", region: "North America" },
  { code: "MIA", city: "Miami", country: "United States", name: "Miami International", region: "North America" },
  { code: "YYZ", city: "Toronto", country: "Canada", name: "Toronto Pearson International", region: "North America", popular: true },
  { code: "YVR", city: "Vancouver", country: "Canada", name: "Vancouver International", region: "North America" },
  { code: "MEX", city: "Mexico City", country: "Mexico", name: "Benito Juárez International", region: "North America" },

  // Asia Pacific
  { code: "SIN", city: "Singapore", country: "Singapore", name: "Singapore Changi", region: "Asia Pacific", popular: true },
  { code: "BKK", city: "Bangkok", country: "Thailand", name: "Suvarnabhumi Airport", region: "Asia Pacific", popular: true },
  { code: "HKT", city: "Phuket", country: "Thailand", name: "Phuket International", region: "Asia Pacific" },
  { code: "KUL", city: "Kuala Lumpur", country: "Malaysia", name: "Kuala Lumpur International", region: "Asia Pacific" },
  { code: "DPS", city: "Bali (Denpasar)", country: "Indonesia", name: "Ngurah Rai International", region: "Asia Pacific", popular: true },
  { code: "HND", city: "Tokyo", country: "Japan", name: "Tokyo Haneda", region: "Asia Pacific", popular: true },
  { code: "NRT", city: "Tokyo", country: "Japan", name: "Narita International", region: "Asia Pacific" },
  { code: "ICN", city: "Seoul", country: "South Korea", name: "Incheon International", region: "Asia Pacific" },
  { code: "HKG", city: "Hong Kong", country: "Hong Kong", name: "Hong Kong International", region: "Asia Pacific" },
  { code: "HAN", city: "Hanoi", country: "Vietnam", name: "Noi Bai International", region: "Asia Pacific" },
  { code: "SGN", city: "Ho Chi Minh City", country: "Vietnam", name: "Tan Son Nhat International", region: "Asia Pacific" },
  { code: "MLE", city: "Malé", country: "Maldives", name: "Velana International", region: "Asia Pacific", popular: true },
  { code: "SYD", city: "Sydney", country: "Australia", name: "Sydney Kingsford Smith", region: "Asia Pacific", popular: true },
  { code: "MEL", city: "Melbourne", country: "Australia", name: "Melbourne Airport", region: "Asia Pacific" },
  { code: "AKL", city: "Auckland", country: "New Zealand", name: "Auckland Airport", region: "Asia Pacific" },

  // Africa & South America
  { code: "CAI", city: "Cairo", country: "Egypt", name: "Cairo International", region: "Africa" },
  { code: "NBO", city: "Nairobi", country: "Kenya", name: "Jomo Kenyatta International", region: "Africa" },
  { code: "JNB", city: "Johannesburg", country: "South Africa", name: "O.R. Tambo International", region: "Africa" },
  { code: "CPT", city: "Cape Town", country: "South Africa", name: "Cape Town International", region: "Africa" },
  { code: "GRU", city: "São Paulo", country: "Brazil", name: "São Paulo/Guarulhos Intl", region: "South America" },
  { code: "BOG", city: "Bogotá", country: "Colombia", name: "El Dorado International", region: "South America" },
];

export const AIRLINES: Record<string, AirlineInfo> = {
  "6E": { code: "6E", name: "IndiGo", lowCost: true, color: "#1E3A8A" },
  "AI": { code: "AI", name: "Air India", alliance: "Star Alliance", lowCost: false, color: "#B91C1C" },
  "QP": { code: "QP", name: "Akasa Air", lowCost: true, color: "#EA580C" },
  "IX": { code: "IX", name: "Air India Express", lowCost: true, color: "#DC2626" },
  "EK": { code: "EK", name: "Emirates", lowCost: false, color: "#991B1B" },
  "QR": { code: "QR", name: "Qatar Airways", alliance: "oneworld", lowCost: false, color: "#701A75" },
  "EY": { code: "EY", name: "Etihad Airways", lowCost: false, color: "#92400E" },
  "SQ": { code: "SQ", name: "Singapore Airlines", alliance: "Star Alliance", lowCost: false, color: "#1E40AF" },
  "BA": { code: "BA", name: "British Airways", alliance: "oneworld", lowCost: false, color: "#1D4ED8" },
  "LH": { code: "LH", name: "Lufthansa", alliance: "Star Alliance", lowCost: false, color: "#0F172A" },
  "AF": { code: "AF", name: "Air France", alliance: "SkyTeam", lowCost: false, color: "#1E3A8A" },
  "KL": { code: "KL", name: "KLM Royal Dutch", alliance: "SkyTeam", lowCost: false, color: "#0284C7" },
  "TK": { code: "TK", name: "Turkish Airlines", alliance: "Star Alliance", lowCost: false, color: "#DC2626" },
  "UA": { code: "UA", name: "United Airlines", alliance: "Star Alliance", lowCost: false, color: "#1E40AF" },
  "DL": { code: "DL", name: "Delta Air Lines", alliance: "SkyTeam", lowCost: false, color: "#1E3A8A" },
  "AC": { code: "AC", name: "Air Canada", alliance: "Star Alliance", lowCost: false, color: "#B91C1C" },
  "NH": { code: "NH", name: "ANA All Nippon", alliance: "Star Alliance", lowCost: false, color: "#0369A1" },
  "TG": { code: "TG", name: "Thai Airways", alliance: "Star Alliance", lowCost: false, color: "#6B21A8" },
  "AK": { code: "AK", name: "AirAsia", lowCost: true, color: "#E11D48" },
  "TR": { code: "TR", name: "Scoot", lowCost: true, color: "#CA8A04" },
  "QF": { code: "QF", name: "Qantas", alliance: "oneworld", lowCost: false, color: "#DC2626" },
  "FZ": { code: "FZ", name: "flydubai", lowCost: true, color: "#0284C7" },
  "FR": { code: "FR", name: "Ryanair", lowCost: true, color: "#073590" },
};

export function findAirport(codeOrCity: string): Airport {
  const clean = codeOrCity.trim().toLowerCase();
  const byCode = GLOBAL_AIRPORTS.find((a) => a.code.toLowerCase() === clean);
  if (byCode) return byCode;
  const byCity = GLOBAL_AIRPORTS.find(
    (a) =>
      a.city.toLowerCase().includes(clean) ||
      a.country.toLowerCase().includes(clean) ||
      a.name.toLowerCase().includes(clean)
  );
  return byCity || GLOBAL_AIRPORTS[0];
}

export function searchAirports(query: string): Airport[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return GLOBAL_AIRPORTS.filter((a) => a.popular).slice(0, 10);
  }
  return GLOBAL_AIRPORTS.filter(
    (a) =>
      a.code.toLowerCase().includes(q) ||
      a.city.toLowerCase().includes(q) ||
      a.country.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q)
  ).slice(0, 12);
}
