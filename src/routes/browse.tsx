import { WeightInput } from "@/components/weight-input";
import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Filter,
  Loader2,
  Package,
  Plane,
  Plus,
  RotateCcw,
  SearchX,
  ShieldCheck,
  SlidersHorizontal,
  UsersRound,
  Weight,
} from "lucide-react";
import { z } from "zod";
import { BookingTracker } from "@/components/booking-tracker";
import { ListingDialog } from "@/components/listing-dialog";
import { ParcelCard, TravelerCard } from "@/components/match-cards";
import { PilotBadge, SiteShell } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  flightAirports,
  matchesFlightFilters,
  parcelMatches,
  travelerMatches,
  type ParcelMatch,
  type TravelerMatch,
} from "@/lib/carrybridge-data";
import { cn } from "@/lib/utils";
import { fetchTravelers, fetchParcels, type LiveTraveler, type LiveParcel } from "@/routes/api/matches";
import { toast } from "sonner";

export const Route = createFileRoute("/browse")({
  validateSearch: z.object({
    origin: z.string().optional(),
    destination: z.string().optional(),
    date: z.string().optional(),
    weight: z.string().optional(),
    kind: z.string().optional(),
    intent: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Browse Flight Matches — CarryBridge" },
      {
        name: "description",
        content:
          "Compare preview traveler baggage space and sender requests between UAE airports and Indian hubs in both directions by route, date, weight and payout.",
      },
      { property: "og:title", content: "Browse Flight Matches — CarryBridge" },
      {
        property: "og:description",
        content:
          "Transparent pilot matches with clear routes, weight tiers, fees and safety steps.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BrowsePage,
});

// Convert a LiveTraveler DB row into the TravelerMatch shape the cards expect
function toTravelerMatch(row: LiveTraveler): TravelerMatch {
  return {
    id: row.id,
    name: "Verified traveler",
    initials: row.origin.slice(0, 2),
    origin: row.origin,
    destination: row.destination,
    city: row.destination,
    date: row.departure_date,
    departure: "—",
    arrival: row.arrival_window,
    weight: Number(row.available_weight_kg),
    payout: row.expected_payout_inr,
    flight: "Pilot listing",
    trips: 0,
    rating: "New",
  };
}

// Convert a LiveParcel DB row into the ParcelMatch shape the cards expect
function toParcelMatch(row: LiveParcel): ParcelMatch {
  return {
    id: row.id,
    name: "Verified sender",
    initials: row.origin.slice(0, 2),
    origin: row.origin,
    destination: row.destination,
    city: row.destination,
    date: row.travel_start,
    window: `${row.travel_start} – ${row.travel_end}`,
    weight: Number(row.weight_kg),
    fee: row.declared_value_inr,
    category: row.category,
    value: row.declared_value_inr,
  };
}

function BrowsePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const kind = search.kind === "parcels" ? "parcels" : "travelers";
  const queryIntent =
    search.intent === "sender" || search.intent === "traveler" ? search.intent : null;
  const [localIntent, setLocalIntent] = useState<"sender" | "traveler" | null>(null);
  const activeIntent = localIntent ?? queryIntent;
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [selectedTraveler, setSelectedTraveler] = useState<TravelerMatch | null>(null);
  const [selectedParcel, setSelectedParcel] = useState<ParcelMatch | null>(null);

  // Live data from Supabase
  const [liveTravelers, setLiveTravelers] = useState<TravelerMatch[]>([]);
  const [rawLiveTravelers, setRawLiveTravelers] = useState<LiveTraveler[]>([]);
  const [liveParcels, setLiveParcels] = useState<ParcelMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const filters = {
      origin: search.origin,
      destination: search.destination,
      date: search.date,
      weight: search.weight,
    };
    Promise.all([
      fetchTravelers({ data: filters }),
      fetchParcels({ data: filters }),
    ])
      .then(([travelers, parcels]) => {
        setRawLiveTravelers(travelers);
        setLiveTravelers(travelers.map(toTravelerMatch));
        setLiveParcels(parcels.map(toParcelMatch));
      })
      .catch((err) => {
        console.error(err);
        toast.error("Could not load live listings. Showing preview data.");
      })
      .finally(() => setLoading(false));
  }, [search.origin, search.destination, search.date, search.weight]);

  // Use live data if available, fall back to demo data
  const displayTravelers = liveTravelers.length > 0
    ? liveTravelers
    : travelerMatches.filter((m) => matchesFlightFilters(m, search, "travelers"));
  const displayParcels = liveParcels.length > 0
    ? liveParcels
    : parcelMatches.filter((m) => matchesFlightFilters(m, search));

  const filteredTravelers = displayTravelers;
  const filteredParcels = displayParcels;
  const resultCount = kind === "travelers" ? filteredTravelers.length : filteredParcels.length;
  const hasFilters = Boolean(search.origin || search.destination || search.date || search.weight);
  const isLive = kind === "travelers" ? liveTravelers.length > 0 : liveParcels.length > 0;

  function updateSearch(patch: {
    origin?: string | undefined;
    destination?: string | undefined;
    date?: string | undefined;
    weight?: string | undefined;
    kind?: string | undefined;
  }) {
    void navigate({
      to: ".",
      search: (previous) => ({ ...previous, ...patch, intent: undefined }),
    });
  }

  function resetFilters() {
    void navigate({ to: ".", search: (previous) => ({ kind: previous.kind }) });
  }

  function closeListing() {
    setLocalIntent(null);
    void navigate({ to: ".", search: (previous) => ({ ...previous, intent: undefined }) });
  }

  function openTraveler(traveler: TravelerMatch) {
    setSelectedTraveler(traveler);
    setSelectedParcel(null);
    setTrackerOpen(true);
  }

  function openParcel(parcel: ParcelMatch) {
    setSelectedParcel(parcel);
    setSelectedTraveler(null);
    setTrackerOpen(true);
  }

  return (
    <SiteShell>
      <section className="border-b bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <PilotBadge />
              <h1 className="mt-5 text-4xl font-extrabold tracking-[-0.045em] sm:text-5xl">
                Find your carry match.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Compare flight space and open parcel requests with the details that matter up front.
                Every card below is illustrative pilot data.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                onClick={() => setLocalIntent("sender")}
                variant="outline"
                className="rounded-full"
              >
                <Package /> Send a parcel
              </Button>
              <Button onClick={() => setLocalIntent("traveler")} className="rounded-full">
                <Plus /> List extra baggage
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div
          className="inline-flex w-full rounded-2xl border bg-card p-1.5 sm:w-auto"
          role="tablist"
          aria-label="Match type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={kind === "travelers"}
            onClick={() => updateSearch({ kind: "travelers" })}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold sm:flex-none",
              kind === "travelers"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            <Plane className="size-4" /> Available travelers{" "}
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px]",
                kind === "travelers" ? "bg-primary-foreground/10" : "bg-muted",
              )}
            >
              {travelerMatches.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={kind === "parcels"}
            onClick={() => updateSearch({ kind: "parcels" })}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold sm:flex-none",
              kind === "parcels"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            <Package className="size-4" /> Parcel requests{" "}
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px]",
                kind === "parcels" ? "bg-primary-foreground/10" : "bg-muted",
              )}
            >
              {parcelMatches.length}
            </span>
          </button>
        </div>

        <div className="mt-6 rounded-3xl border bg-card p-5 shadow-card sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontal className="size-4 text-success" /> Refine matches
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" /> Reset filters
              </button>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="browse-origin">Origin airport</Label>
              <Select
                value={search.origin ?? "ALL"}
                onValueChange={(value) =>
                  updateSearch({ origin: value === "ALL" ? undefined : value })
                }
              >
                <SelectTrigger id="browse-origin" className="h-11 w-full rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All origin airports</SelectItem>
                  {flightAirports.map((airport) => (
                    <SelectItem key={airport.code} value={airport.code}>
                      {airport.city} · {airport.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="browse-destination">Destination airport</Label>
              <Select
                value={search.destination ?? "ALL"}
                onValueChange={(value) =>
                  updateSearch({ destination: value === "ALL" ? undefined : value })
                }
              >
                <SelectTrigger id="browse-destination" className="h-11 w-full rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All destination airports</SelectItem>
                  {flightAirports.map((city) => (
                    <SelectItem key={city.code} value={city.code}>
                      {city.city} · {city.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="browse-date">Travel on or after</Label>
              <Input
                id="browse-date"
                suppressHydrationWarning
                type="date"
                value={search.date ?? ""}
                onChange={(event) => updateSearch({ date: event.target.value || undefined })}
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="browse-weight">Weight</Label>
              <WeightInput
                id="browse-weight"
                value={search.weight ?? ""}
                onChange={(kg) => updateSearch({ weight: kg || undefined })}
                optional
              />
            </div>
          </div>
        </div>

        <div className="mb-5 mt-8 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold">
              {kind === "travelers" ? "Travelers with extra space" : "Open sender requests"}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {loading ? "Loading…" : `${resultCount} ${isLive ? "live" : "preview"} ${resultCount === 1 ? "match" : "matches"} · UAE ↔ India`}
            </p>
          </div>
          <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
            {loading
              ? <><Loader2 className="size-3.5 animate-spin" /> Loading live data</>  
              : <><Filter className="size-3.5" /> {isLive ? "Live from Supabase" : "Preview data"}</>}
          </span>
        </div>

        {resultCount > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {kind === "travelers"
              ? filteredTravelers.map((traveler) => (
                  <TravelerCard
                    key={traveler.id}
                    traveler={traveler}
                    onAction={() => openTraveler(traveler)}
                    liveData={rawLiveTravelers.find((r) => r.id === traveler.id)}
                  />
                ))
              : filteredParcels.map((parcel) => (
                  <ParcelCard key={parcel.id} parcel={parcel} onAction={() => openParcel(parcel)} />
                ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <SearchX className="size-6" />
            </span>
            <h3 className="mt-5 text-xl font-bold">No preview matches on those details.</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Try another origin, destination, date or weight tier. You can also submit your own
              request for pilot review.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button onClick={resetFilters} variant="outline" className="rounded-full">
                <RotateCcw /> Clear filters
              </Button>
              <Button
                onClick={() => setLocalIntent(kind === "travelers" ? "sender" : "traveler")}
                className="rounded-full"
              >
                {kind === "travelers" ? "Send a parcel" : "List baggage"}
                <ArrowRight />
              </Button>
            </div>
          </div>
        )}

        <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-success">
              <ShieldCheck className="size-4" /> Before you approve any match
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-primary-foreground/60">
              Check the item category, inspect the parcel open, and never accept a sealed box from a
              sender. Payment stays in escrow until the recipient PIN is verified.
            </p>
            <Link
              to="/safety"
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary-foreground hover:text-success"
            >
              Read the complete safety standard <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="flex gap-5 text-xs text-primary-foreground/65">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-success" /> Mutual approval
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-success" /> Visible payout
            </span>
          </div>
        </div>
      </section>

      {activeIntent ? (
        <ListingDialog
          kind={activeIntent}
          open
          onOpenChange={(open) => {
            if (!open) closeListing();
          }}
          defaultOrigin={
            search.origin ??
            (search.destination &&
            ["AUH", "DXB", "DWC", "SHJ", "RKT", "AAN", "FJR"].includes(search.destination)
              ? "COK"
              : "AUH")
          }
          defaultDestination={
            search.destination ??
            (search.origin &&
            !["AUH", "DXB", "DWC", "SHJ", "RKT", "AAN", "FJR"].includes(search.origin)
              ? "DXB"
              : "COK")
          }
        />
      ) : null}
      <BookingTracker
        open={trackerOpen}
        onOpenChange={setTrackerOpen}
        {...(selectedTraveler
          ? { traveler: selectedTraveler }
          : selectedParcel
            ? { parcel: selectedParcel }
            : {})}
      />
    </SiteShell>
  );
}
