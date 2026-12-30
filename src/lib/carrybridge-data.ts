export const PILOT_DATE_MIN = "2026-12-22";
export const DEFAULT_TRAVEL_DATE = "2027-01-08";
export const DEMO_DELIVERY_PIN = "4826";

export type TransportMode = "flights" | "trains" | "buses";
export type MatchKind = "travelers" | "parcels";

export interface Destination {
  code: string;
  city: string;
  airport: string;
}

export interface TravelerMatch {
  id: string;
  name: string;
  initials: string;
  origin: string;
  destination: string;
  city: string;
  date: string;
  departure: string;
  arrival: string;
  weight: number;
  payout: number;
  flight: string;
  trips: number;
  rating: string;
}

export interface ParcelMatch {
  id: string;
  name: string;
  initials: string;
  origin: string;
  destination: string;
  city: string;
  date: string;
  window: string;
  weight: number;
  fee: number;
  category: string;
  value: number;
}

export const destinations: Destination[] = [
  { code: "COK", city: "Kochi", airport: "Cochin International" },
  { code: "HYD", city: "Hyderabad", airport: "Rajiv Gandhi International" },
  { code: "MAA", city: "Chennai", airport: "Chennai International" },
  { code: "BLR", city: "Bengaluru", airport: "Kempegowda International" },
  { code: "BOM", city: "Mumbai", airport: "Chhatrapati Shivaji International" },
  { code: "DEL", city: "Delhi", airport: "Indira Gandhi International" },
  { code: "VGA", city: "Vijayawada", airport: "Vijayawada International" },
  { code: "VTZ", city: "Visakhapatnam", airport: "Visakhapatnam International" },
];

export const uaeAirports: Destination[] = [
  { code: "AUH", city: "Abu Dhabi", airport: "Zayed International" },
  { code: "DXB", city: "Dubai", airport: "Dubai International" },
  { code: "DWC", city: "Dubai Al Maktoum", airport: "Al Maktoum International" },
  { code: "SHJ", city: "Sharjah", airport: "Sharjah International" },
  { code: "RKT", city: "Ras Al Khaimah", airport: "Ras Al Khaimah International" },
  { code: "AAN", city: "Al Ain", airport: "Al Ain International" },
  { code: "FJR", city: "Fujairah", airport: "Fujairah International" },
];
export const flightAirports = [...uaeAirports, ...destinations];
export function airportCity(code: string) {
  return flightAirports.find((airport) => airport.code === code)?.city ?? code;
}
export function isSupportedFlightRoute(origin: string, destination: string) {
  const isUae = (code: string) => uaeAirports.some((airport) => airport.code === code);
  const isIndia = (code: string) => destinations.some((airport) => airport.code === code);
  return (isUae(origin) && isIndia(destination)) || (isIndia(origin) && isUae(destination));
}
export function matchesFlightFilters(
  match: { origin: string; destination: string; date: string; weight: number },
  filters: {
    origin?: string | undefined;
    destination?: string | undefined;
    date?: string | undefined;
    weight?: string | undefined;
  },
  kind: "travelers" | "parcels" = "parcels",
) {
  return (
    (!filters.origin || filters.origin === "ALL" || match.origin === filters.origin) &&
    (!filters.destination ||
      filters.destination === "ALL" ||
      match.destination === filters.destination) &&
    (!filters.date || match.date >= filters.date) &&
    (!filters.weight || filters.weight === "ALL" || (kind === "travelers"
        ? match.weight >= Number(filters.weight)
        : match.weight <= Number(filters.weight)))
  );
}

export const allowedCategories = [
  "Factory-sealed snacks & dates",
  "Factory-sealed chocolates",
  "Personal clothes & footwear",
  "Sealed toiletries with receipt",
] as const;

export const bannedItems = [
  { title: "Cash, gold & jewelry", note: "No currency, precious metals or valuables." },
  {
    title: "Electronics & lithium batteries",
    note: "Including phones, power banks and spare batteries.",
  },
  { title: "Medicines", note: "No prescription, over-the-counter or Ayurvedic medicines." },
  { title: "Liquids & powders", note: "Including unsealed cosmetics, spices and protein powders." },
  {
    title: "Sealed or uninspected boxes",
    note: "Every parcel must be opened and inspected before sealing.",
  },
];

export const travelerMatches: TravelerMatch[] = [
  {
    id: "tr-arjun-cok",
    name: "Arjun M.",
    initials: "AM",
    origin: "AUH",
    destination: "COK",
    city: "Kochi",
    date: "2027-01-08",
    departure: "21:05",
    arrival: "02:40 +1",
    weight: 10,
    payout: 1400,
    flight: "Etihad · EY 290",
    trips: 6,
    rating: "4.9",
  },
  {
    id: "tr-sarah-hyd",
    name: "Sarah V.",
    initials: "SV",
    origin: "AUH",
    destination: "HYD",
    city: "Hyderabad",
    date: "2027-01-10",
    departure: "14:20",
    arrival: "19:45",
    weight: 10,
    payout: 1300,
    flight: "Etihad · EY 276",
    trips: 4,
    rating: "4.8",
  },
  {
    id: "tr-imran-maa",
    name: "Imran K.",
    initials: "IK",
    origin: "AUH",
    destination: "MAA",
    city: "Chennai",
    date: "2027-01-12",
    departure: "22:10",
    arrival: "03:35 +1",
    weight: 5,
    payout: 750,
    flight: "Etihad · EY 268",
    trips: 8,
    rating: "5.0",
  },
  {
    id: "tr-neha-blr",
    name: "Neha R.",
    initials: "NR",
    origin: "AUH",
    destination: "BLR",
    city: "Bengaluru",
    date: "2027-01-15",
    departure: "20:45",
    arrival: "02:10 +1",
    weight: 10,
    payout: 1400,
    flight: "Etihad · EY 236",
    trips: 3,
    rating: "4.9",
  },
  {
    id: "tr-vikram-bom",
    name: "Vikram S.",
    initials: "VS",
    origin: "AUH",
    destination: "BOM",
    city: "Mumbai",
    date: "2027-01-17",
    departure: "13:35",
    arrival: "18:10",
    weight: 10,
    payout: 1200,
    flight: "Etihad · EY 204",
    trips: 5,
    rating: "4.7",
  },
  {
    id: "tr-divya-del",
    name: "Divya P.",
    initials: "DP",
    origin: "AUH",
    destination: "DEL",
    city: "Delhi",
    date: "2027-01-19",
    departure: "21:30",
    arrival: "02:20 +1",
    weight: 5,
    payout: 700,
    flight: "Etihad · EY 218",
    trips: 7,
    rating: "4.9",
  },
];

export const parcelMatches: ParcelMatch[] = [
  {
    id: "pc-meera-cok",
    name: "Meera J.",
    initials: "MJ",
    origin: "AUH",
    destination: "COK",
    city: "Kochi",
    date: "2027-01-08",
    window: "Jan 7–9",
    weight: 5,
    fee: 1100,
    category: "Personal clothes & footwear",
    value: 4500,
  },
  {
    id: "pc-thomas-hyd",
    name: "Thomas G.",
    initials: "TG",
    origin: "AUH",
    destination: "HYD",
    city: "Hyderabad",
    date: "2027-01-10",
    window: "Jan 9–12",
    weight: 10,
    fee: 2000,
    category: "Factory-sealed snacks & dates",
    value: 3200,
  },
  {
    id: "pc-anita-maa",
    name: "Anita S.",
    initials: "AS",
    origin: "AUH",
    destination: "MAA",
    city: "Chennai",
    date: "2027-01-12",
    window: "Jan 11–14",
    weight: 5,
    fee: 1100,
    category: "Factory-sealed chocolates",
    value: 2500,
  },
  {
    id: "pc-rahul-blr",
    name: "Rahul N.",
    initials: "RN",
    origin: "AUH",
    destination: "BLR",
    city: "Bengaluru",
    date: "2027-01-15",
    window: "Jan 13–16",
    weight: 10,
    fee: 2000,
    category: "Sealed toiletries with receipt",
    value: 6000,
  },
  {
    id: "pc-fathima-vga",
    name: "Fathima A.",
    initials: "FA",
    origin: "AUH",
    destination: "VGA",
    city: "Vijayawada",
    date: "2027-01-18",
    window: "Jan 16–20",
    weight: 5,
    fee: 1100,
    category: "Personal clothes & footwear",
    value: 3800,
  },
];

// Illustrative routes only; availability and flight details require pilot review.
travelerMatches.push(
  {
    ...travelerMatches[0]!,
    id: "tr-dubai-cok",
    origin: "DXB",
    name: "Riya S.",
    initials: "RS",
    flight: "Dubai flight · preview",
  },
  {
    ...travelerMatches[1]!,
    id: "tr-sharjah-hyd",
    origin: "SHJ",
    name: "Omar A.",
    initials: "OA",
    flight: "Sharjah flight · preview",
  },
  {
    ...travelerMatches[0]!,
    id: "tr-cok-dubai",
    origin: "COK",
    destination: "DXB",
    city: "Dubai",
    name: "Anil K.",
    initials: "AK",
    flight: "India–UAE flight · preview",
  },
  {
    ...travelerMatches[1]!,
    id: "tr-hyd-sharjah",
    origin: "HYD",
    destination: "SHJ",
    city: "Sharjah",
    name: "Sana R.",
    initials: "SR",
    flight: "India–UAE flight · preview",
  },
  {
    ...travelerMatches[2]!,
    id: "tr-maa-auh",
    origin: "MAA",
    destination: "AUH",
    city: "Abu Dhabi",
    flight: "India–UAE flight · preview",
  },
);
parcelMatches.push(
  { ...parcelMatches[0]!, id: "pc-dubai-cok", origin: "DXB" },
  { ...parcelMatches[1]!, id: "pc-sharjah-hyd", origin: "SHJ" },
  { ...parcelMatches[0]!, id: "pc-cok-dubai", origin: "COK", destination: "DXB", city: "Dubai" },
  {
    ...parcelMatches[1]!,
    id: "pc-hyd-sharjah",
    origin: "HYD",
    destination: "SHJ",
    city: "Sharjah",
  },
);

export const pilotEconomics = {
  senderFee: 2000,
  travelerPayout: 1400,
  escrowAndSupport: 400,
  inspectionAndOperations: 200,
} as const;

export function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPilotDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function isWhitelistedCategory(category: string) {
  return allowedCategories.some((allowed) => allowed === category);
}

export function canReleasePayout(enteredPin: string, inspectionApproved: boolean) {
  return inspectionApproved && enteredPin === DEMO_DELIVERY_PIN;
}
