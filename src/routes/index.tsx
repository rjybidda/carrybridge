import { WeightInput } from "@/components/weight-input";
import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  IndianRupee,
  Clock3,
  Handshake,
  LockKeyhole,
  MessageCircle,
  Package,
  PackageCheck,
  Plane,
  Search,
  ShieldCheck,
  Sparkles,
  Weight,
} from "lucide-react";
import { FlightRouteFields } from "@/components/flight-route-fields";
import { BookingTracker } from "@/components/booking-tracker";
import { ItemPolicy } from "@/components/item-policy";
import { ListingDialog } from "@/components/listing-dialog";
import { TravelerCard } from "@/components/match-cards";
import { PilotBadge, SiteShell } from "@/components/site-chrome";
import { TransportSwitcher } from "@/components/transport-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WaitlistCard } from "@/components/waitlist-card";
import { WhatsAppBanner } from "@/components/whatsapp-banner";
import {
  DEFAULT_TRAVEL_DATE,
  formatINR,
  formatPilotDate,
  PILOT_DATE_MIN,
  parcelMatches,
  pilotEconomics,
  travelerMatches,
  type TransportMode,
  type TravelerMatch,
} from "@/lib/carrybridge-data";

export const Route = createFileRoute("/")({
  validateSearch: (search): { mode?: TransportMode } => {
    const mode = search["mode"];
    return mode === "trains" || mode === "buses" || mode === "flights" ? { mode } : {};
  },
  head: () => ({
    meta: [
      { title: "CarryBridge — Extra baggage, safer deliveries" },
      {
        name: "description",
        content:
          "Share flight baggage space between UAE airports and Indian hubs in either direction with approved items, open-box inspection, escrow and PIN-confirmed delivery.",
      },
      { property: "og:title", content: "CarryBridge — Extra baggage, safer deliveries" },
      {
        property: "og:description",
        content:
          "A trusted flight-first handoff network for approved personal items between the UAE and India.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const safetySteps = [
  {
    title: "Match & approve",
    description:
      "Sender and traveler agree on the route, whitelisted item, weight and terms before anything changes hands.",
    icon: Handshake,
    label: "Mutual approval",
  },
  {
    title: "Payment held in escrow",
    description:
      "The sender funds the booking, but the traveler is not paid yet. Everyone can see the protected amount.",
    icon: LockKeyhole,
    label: "₹2,000 / 10 kg example",
  },
  {
    title: "Open, inspect & seal",
    description:
      "The traveler opens and checks every item, declines anything unexpected, then uses a tamper-evident bag seal.",
    icon: PackageCheck,
    label: "Traveler has final say",
  },
  {
    title: "Verify PIN & release",
    description:
      "At arrival, the recipient shares a 4-digit PIN. Delivery confirmation triggers the traveler payout.",
    icon: ShieldCheck,
    label: "WhatsApp + support fallback",
  },
];

function Index() {
  const mode = Route.useSearch().mode ?? "flights";
  const navigate = useNavigate();
  const [origin, setOrigin] = useState("AUH");
  const [destination, setDestination] = useState("COK");
  const [date, setDate] = useState(DEFAULT_TRAVEL_DATE);
  const [weight, setWeight] = useState("10");
  const [listingKind, setListingKind] = useState<"sender" | "traveler" | null>(null);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [selectedTraveler, setSelectedTraveler] = useState<TravelerMatch | null>(null);

  function searchMatches(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void navigate({
      to: "/browse",
      search: { origin, destination, date, weight, kind: "travelers" },
    });
  }

  function openTravelerMatch(traveler: TravelerMatch) {
    setSelectedTraveler(traveler);
    setTrackerOpen(true);
  }

  return (
    <SiteShell>
      <div className="border-b bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 pt-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <TransportSwitcher active={mode} />
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 text-success" /> One careful handoff at a time.
          </p>
        </div>
      </div>

      {mode !== "flights" ? (
        <WaitlistCard mode={mode} />
      ) : (
        <>
          <section className="relative overflow-hidden pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
            <div className="hero-grid pointer-events-none absolute inset-0 opacity-45" />
            <div className="pointer-events-none absolute -right-32 top-10 size-96 rounded-full bg-success-soft blur-3xl" />
            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs font-semibold shadow-xs">
                    <span className="size-2 rounded-full bg-success" /> Now piloting · UAE ↔ India
                    <ChevronRight className="size-3.5 text-muted-foreground" />
                  </div>
                  <h1 className="mt-6 max-w-2xl text-[2.75rem] font-extrabold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-[4.15rem]">
                    Extra baggage.
                    <br />
                    <span className="text-success">A little closer</span> to home.
                  </h1>
                  <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                    Connect with verified travelers, send only pre-approved personal items, and
                    follow every handoff—from open-box inspection to PIN-confirmed delivery.
                  </p>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Button
                      onClick={() => setListingKind("sender")}
                      size="lg"
                      className="h-13 rounded-full px-6 text-base"
                    >
                      Send a parcel <ArrowRight />
                    </Button>
                    <Button
                      onClick={() => setListingKind("traveler")}
                      size="lg"
                      variant="outline"
                      className="h-13 rounded-full bg-card px-6 text-base"
                    >
                      List extra baggage <Package />
                    </Button>
                  </div>
                  <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-xs font-medium text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="size-4 text-success" /> Whitelisted items only
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="size-4 text-success" /> Escrow protected
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="size-4 text-success" /> 4-digit delivery PIN
                    </span>
                  </div>
                </div>

                <div className="relative mx-auto w-full max-w-lg lg:mx-0">
                  <div className="absolute -left-4 top-14 z-10 hidden items-center gap-2 rounded-2xl border bg-card px-4 py-3 shadow-lift sm:flex">
                    <span className="flex size-8 items-center justify-center rounded-full bg-success-soft text-success">
                      <LockKeyhole className="size-4" />
                    </span>
                    <div>
                      <p className="text-[10px] text-muted-foreground">Sender payment</p>
                      <p className="text-xs font-bold">Held safely in escrow</p>
                    </div>
                  </div>
                  <div className="ml-auto w-full rounded-[2rem] border bg-card p-6 shadow-lift sm:w-[88%] sm:p-7">
                    <div className="flex items-center justify-between">
                      <PilotBadge />
                      <span className="text-[11px] font-medium text-muted-foreground">
                        Match #CB1042
                      </span>
                    </div>
                    <div className="mt-6 flex items-center gap-4 rounded-2xl bg-primary p-5 text-primary-foreground">
                      <div>
                        <p className="font-display text-2xl font-extrabold">AUH</p>
                        <p className="mt-1 text-[11px] text-primary-foreground/55">
                          21:05 · Abu Dhabi
                        </p>
                      </div>
                      <div className="relative h-px flex-1 bg-primary-foreground/20">
                        <Plane className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 bg-primary text-success" />
                      </div>
                      <div className="text-right">
                        <p className="font-display text-2xl font-extrabold">COK</p>
                        <p className="mt-1 text-[11px] text-primary-foreground/55">02:40 · Kochi</p>
                      </div>
                    </div>
                    <div className="mt-6 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-full bg-sky-soft text-xs font-bold">
                          AM
                        </span>
                        <div>
                          <p className="flex items-center gap-1.5 text-sm font-semibold">
                            Arjun M. <BadgeCheck className="size-4 text-success" />
                          </p>
                          <p className="text-xs text-muted-foreground">
                            6 pilot trips · 4.9 rating
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-success-soft px-3 py-1.5 text-xs font-bold text-success">
                        10 kg free
                      </span>
                    </div>
                    <div className="mt-6 space-y-3 rounded-2xl border p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <Package className="size-4" /> Approved item
                        </span>
                        <span className="font-semibold">Sealed dates & snacks</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <CalendarDays className="size-4" /> Travel date
                        </span>
                        <span className="font-semibold">{formatPilotDate("2027-01-08")}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <ShieldCheck className="size-4" /> Delivery
                        </span>
                        <span className="font-semibold text-success">PIN protected</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openTravelerMatch(travelerMatches[0]!)}
                      className="mt-5 flex w-full items-center justify-between rounded-xl bg-secondary px-4 py-3 text-left text-xs font-semibold transition-colors hover:bg-accent"
                    >
                      View the escrow journey <ArrowRight className="size-4" />
                    </button>
                  </div>
                  <div className="absolute -bottom-5 right-0 z-10 flex items-center gap-2 rounded-2xl border bg-card px-4 py-3 shadow-lift">
                    <span className="flex size-8 items-center justify-center rounded-full bg-success text-success-foreground">
                      <Check className="size-4" />
                    </span>
                    <div>
                      <p className="text-[10px] text-muted-foreground">Recipient verified</p>
                      <p className="text-xs font-bold">Payout ready to release</p>
                    </div>
                  </div>
                </div>
              </div>

              <form
                onSubmit={searchMatches}
                className="relative z-20 mt-16 rounded-3xl border bg-card p-4 shadow-lift sm:mt-20 sm:p-5"
              >
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[2.5fr_0.9fr_0.65fr_auto] lg:items-end">
                  <div className="md:col-span-2 lg:col-span-1">
                    <FlightRouteFields
                      prefix="hero"
                      origin={origin}
                      destination={destination}
                      onChange={(from, to) => {
                        setOrigin(from);
                        setDestination(to);
                      }}
                    />
                  </div>
                  <div className="space-y-2 lg:border-r lg:pr-5">
                    <Label
                      htmlFor="hero-date"
                      className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground"
                    >
                      Travel date
                    </Label>
                    <Input
                      id="hero-date"
                      suppressHydrationWarning
                      type="date"
                      min={PILOT_DATE_MIN}
                      value={date}
                      onChange={(event) => setDate(event.target.value)}
                      className="h-11 border-0 px-0 shadow-none"
                    />
                  </div>
                  <div className="space-y-2 lg:border-r lg:pr-5">
                    <Label
                      htmlFor="hero-weight"
                      className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground"
                    >
                      Weight
                    </Label>
                    <WeightInput id="hero-weight" value={weight} onChange={setWeight} optional />
                  </div>
                  <Button type="submit" size="lg" className="h-12 rounded-xl px-6">
                    <Search /> Find a match
                  </Button>
                </div>
              </form>
              <p className="mt-3 text-center text-[11px] text-muted-foreground">
                Search explores illustrative pilot listings. Submissions are reviewed before any
                live match.
              </p>
            </div>
          </section>

          <section className="border-y bg-card">
            <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x px-4 py-7 sm:px-6 md:grid-cols-4 lg:px-8">
              {[
                ["100%", "open-box inspection"],
                ["4 digits", "to confirm delivery"],
                ["₹0", "paid before escrow"],
                ["8 hubs", "across India"],
              ].map(([value, label], index) => (
                <div
                  key={label}
                  className={`px-4 py-3 text-center ${index === 2 ? "border-t md:border-t-0" : ""} ${index === 3 ? "border-t md:border-t-0" : ""}`}
                >
                  <p className="font-display text-xl font-extrabold sm:text-2xl">{value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <PilotBadge />
                <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
                  This week’s possible matches.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                  Realistic preview listings show exactly what to compare: route, date, available
                  weight and payout.
                </p>
              </div>
              <Button asChild variant="outline" className="w-fit rounded-full">
                <Link to="/browse">
                  Browse all matches <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[travelerMatches[0]!, travelerMatches[6]!, travelerMatches[8]!].map((traveler) => (
                <TravelerCard
                  key={traveler.id}
                  traveler={traveler}
                  compact
                  onAction={() => openTravelerMatch(traveler)}
                />
              ))}
            </div>
            <article className="mt-5 grid gap-5 rounded-3xl border bg-card p-5 shadow-card sm:p-6 lg:grid-cols-[auto_1fr_auto_auto_auto] lg:items-center">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-sky-soft text-primary">
                  <Package className="size-5" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Latest sender request · Preview
                  </p>
                  <p className="mt-1 text-sm font-semibold">Thomas G. · 10 kg</p>
                </div>
              </div>
              <div>
                <p className="font-display text-lg font-bold">AUH → HYD</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Factory-sealed snacks & dates · Jan 9–12
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">Declared value</p>
                <p className="mt-1 text-sm font-bold">
                  {formatINR(parcelMatches[1]?.value ?? 3200)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">Sender escrow</p>
                <p className="mt-1 text-sm font-bold text-success">
                  {formatINR(parcelMatches[1]?.fee ?? 2000)}
                </p>
              </div>
              <Button asChild variant="outline" className="rounded-xl">
                <Link to="/browse" search={{ kind: "parcels" }}>
                  View parcel requests <ArrowRight />
                </Link>
              </Button>
            </article>
          </section>

          <section className="bg-primary py-20 text-primary-foreground sm:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl">
                  <PilotBadge dark />
                  <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
                    Trust is a sequence,
                    <br />
                    not a promise.
                  </h2>
                  <p className="mt-4 text-sm leading-6 text-primary-foreground/60 sm:text-base">
                    Every state change has an owner and a visible next step. No parcel moves forward
                    because someone “said so”.
                  </p>
                </div>
                <Button
                  asChild
                  variant="outline"
                  className="w-fit rounded-full border-primary-foreground/20 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                >
                  <Link to="/safety">
                    Read our safety standard <ArrowRight />
                  </Link>
                </Button>
              </div>
              <div className="relative mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                {safetySteps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <article
                      key={step.title}
                      className="relative rounded-3xl border border-primary-foreground/10 bg-primary-foreground/5 p-6"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-success text-success-foreground">
                          <Icon className="size-5" />
                        </span>
                        <span className="font-display text-4xl font-extrabold text-primary-foreground/10">
                          0{index + 1}
                        </span>
                      </div>
                      <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
                      <p className="mt-3 text-sm leading-6 text-primary-foreground/55">
                        {step.description}
                      </p>
                      <p className="mt-5 border-t border-primary-foreground/10 pt-4 text-[11px] font-semibold text-success">
                        {step.label}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-success">
                A strict list, not a grey area
              </p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
                If it’s not approved, it doesn’t fly.
              </h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">
                The whitelist protects travelers, recipients and everyone else on the flight. There
                are no exceptions for “just this once”.
              </p>
            </div>
            <div className="mt-10">
              <ItemPolicy />
            </div>
          </section>

          <section className="border-y bg-card py-20 sm:py-24">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-success">
                  Transparent by design
                </p>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.04em] sm:text-4xl">
                  Know where every rupee goes.
                </h2>
                <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">
                  No surprise deduction after delivery. This illustrative 10 kg flight tier shows
                  the sender fee, traveler payout and the cost of keeping the handoff accountable.
                </p>
                <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-success">
                  <CheckCircle2 className="size-4" /> No hidden platform fee at payout
                </div>
              </div>
              <div className="overflow-hidden rounded-3xl border bg-background shadow-card">
                <div className="flex flex-col gap-4 border-b bg-secondary p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">
                      ILLUSTRATIVE 10 KG FLIGHT TIER
                    </p>
                    <p className="mt-2 text-sm font-semibold">UAE ↔ India · either direction</p>
                  </div>
                  <PilotBadge />
                </div>
                <div className="p-6 sm:p-7">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Sender pays into escrow</p>
                      <p className="mt-1 font-display text-4xl font-extrabold tracking-tight">
                        {formatINR(pilotEconomics.senderFee)}
                      </p>
                    </div>
                    <IndianRupee className="size-9 text-success" />
                  </div>
                  <div className="mt-6 flex h-2.5 overflow-hidden rounded-full">
                    <span className="w-[70%] bg-success" />
                    <span className="w-[20%] bg-primary" />
                    <span className="w-[10%] bg-warning" />
                  </div>
                  <div className="mt-6 space-y-4">
                    {[
                      [
                        "Traveler payout after delivery",
                        pilotEconomics.travelerPayout,
                        "70%",
                        "bg-success",
                      ],
                      [
                        "Escrow & customer support",
                        pilotEconomics.escrowAndSupport,
                        "20%",
                        "bg-primary",
                      ],
                      [
                        "Inspection & pilot operations",
                        pilotEconomics.inspectionAndOperations,
                        "10%",
                        "bg-warning",
                      ],
                    ].map(([label, amount, percent, color]) => (
                      <div key={String(label)} className="flex items-center gap-3">
                        <span className={`size-2.5 shrink-0 rounded-full ${color}`} />
                        <span className="min-w-0 flex-1 text-sm text-muted-foreground">
                          {label}
                        </span>
                        <span className="text-xs text-muted-foreground">{percent}</span>
                        <span className="w-16 text-right text-sm font-bold">
                          {formatINR(Number(amount))}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 border-t pt-4 text-xs leading-5 text-muted-foreground">
                    Final pilot pricing can vary by weight and corridor. The full fee and traveler
                    payout are shown before either party approves.
                  </div>
                </div>
              </div>
            </div>
          </section>

          <WhatsAppBanner
            onTrack={() => {
              setSelectedTraveler(null);
              setTrackerOpen(true);
            }}
          />

          <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
            <div className="rounded-[2rem] border bg-card p-8 text-center shadow-card sm:p-12">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-success-soft text-success">
                <MessageCircle className="size-6" />
              </span>
              <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-extrabold tracking-[-0.04em]">
                Ready to make baggage space useful?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                Join the UAE–India pilot as a sender or traveler. Every request is reviewed before a
                match is suggested.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button
                  onClick={() => setListingKind("sender")}
                  size="lg"
                  className="rounded-full px-6"
                >
                  Send a parcel <ArrowRight />
                </Button>
                <Button
                  onClick={() => setListingKind("traveler")}
                  size="lg"
                  variant="outline"
                  className="rounded-full px-6"
                >
                  List extra baggage <Weight />
                </Button>
              </div>
            </div>
          </section>
        </>
      )}

      {listingKind ? (
        <ListingDialog
          kind={listingKind}
          open
          onOpenChange={(open) => {
            if (!open) setListingKind(null);
          }}
          defaultOrigin={origin}
          defaultDestination={destination}
        />
      ) : null}
      <BookingTracker
        open={trackerOpen}
        onOpenChange={setTrackerOpen}
        {...(selectedTraveler ? { traveler: selectedTraveler } : {})}
      />
    </SiteShell>
  );
}
