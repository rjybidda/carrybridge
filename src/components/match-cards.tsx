import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Clock3,
  Package,
  Plane,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  airportCity,
  formatINR,
  formatPilotDate,
  type ParcelMatch,
  type TravelerMatch,
} from "@/lib/carrybridge-data";
import { cn } from "@/lib/utils";
import { RequestMatchDialog } from "@/components/request-match-dialog";
import type { LiveTraveler } from "@/routes/api/matches";

function RouteVisual({
  origin,
  code,
  city,
  compact = false,
}: {
  origin: string;
  code: string;
  city: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn("flex items-center gap-3 rounded-2xl bg-secondary", compact ? "p-4" : "p-5")}
    >
      <div>
        <p className="font-display text-xl font-extrabold tracking-tight">{origin}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{airportCity(origin)}</p>
      </div>
      <div className="relative h-px flex-1 bg-border">
        <span className="absolute left-0 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-muted-foreground" />
        <Plane className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 bg-secondary text-success" />
        <span className="absolute right-0 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-success" />
      </div>
      <div className="text-right">
        <p className="font-display text-xl font-extrabold tracking-tight">{code}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{city}</p>
      </div>
    </div>
  );
}

function PersonHeader({
  name,
  initials,
  detail,
}: {
  name: string;
  initials: string;
  detail: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sky-soft font-display text-xs font-bold text-primary">
          {initials}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-semibold">{name}</p>
            <BadgeCheck className="size-4 shrink-0 text-success" />
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">{detail}</p>
        </div>
      </div>
      <span className="shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        Preview
      </span>
    </div>
  );
}

export function TravelerCard({
  traveler,
  onAction,
  compact = false,
  liveData,
}: {
  traveler: TravelerMatch;
  onAction: () => void;
  compact?: boolean;
  liveData?: LiveTraveler;
}) {
  const [requestOpen, setRequestOpen] = useState(false);
  const isLive = !!liveData;

  return (
    <article className="group flex h-full flex-col rounded-3xl border bg-card p-5 shadow-card transition-transform duration-200 hover:-translate-y-1 hover:shadow-lift sm:p-6">
      <PersonHeader
        name={traveler.name}
        initials={traveler.initials}
        detail={isLive ? `${traveler.origin} → ${traveler.destination}` : `${traveler.trips} pilot trips · ${traveler.rating}`}
      />
      <div className="mt-5">
        <RouteVisual
          origin={traveler.origin}
          code={traveler.destination}
          city={traveler.city}
          compact={compact}
        />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 text-sm">
        <div className="flex items-start gap-2">
          <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div>
            <p className="text-[11px] text-muted-foreground">Departure</p>
            <p className="mt-0.5 font-semibold">{formatPilotDate(traveler.date)}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Clock3 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div>
            <p className="text-[11px] text-muted-foreground">Arrival window</p>
            <p className="mt-0.5 font-semibold">{traveler.arrival}</p>
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        {traveler.flight} · Departs {traveler.departure}
      </p>
      <div className="mt-5 flex items-end justify-between gap-4 border-t pt-5">
        <div>
          <p className="text-[11px] text-muted-foreground">Available space</p>
          <p className="mt-1 font-display text-lg font-bold">{traveler.weight} kg</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-muted-foreground">Traveler payout</p>
          <p className="mt-1 font-display text-xl font-extrabold text-success">
            {formatINR(traveler.payout)}
          </p>
        </div>
      </div>
      {isLive ? (
        <>
          <Button
            onClick={() => setRequestOpen(true)}
            className="mt-5 w-full rounded-xl bg-success text-success-foreground hover:bg-success/90"
          >
            Request this traveler <ArrowRight />
          </Button>
          <RequestMatchDialog
            traveler={liveData!}
            open={requestOpen}
            onOpenChange={setRequestOpen}
          />
        </>
      ) : (
        <Button
          onClick={onAction}
          variant="outline"
          className="mt-5 w-full rounded-xl group-hover:border-success group-hover:bg-success-soft group-hover:text-success"
        >
          View match & safety flow <ArrowRight />
        </Button>
      )}
    </article>
  );
}

export function ParcelCard({ parcel, onAction }: { parcel: ParcelMatch; onAction: () => void }) {
  return (
    <article className="group flex h-full flex-col rounded-3xl border bg-card p-5 shadow-card transition-transform duration-200 hover:-translate-y-1 hover:shadow-lift sm:p-6">
      <PersonHeader
        name={parcel.name}
        initials={parcel.initials}
        detail="Sender identity previewed"
      />
      <div className="mt-5">
        <RouteVisual origin={parcel.origin} code={parcel.destination} city={parcel.city} />
      </div>
      <div className="mt-5 rounded-2xl border p-4">
        <div className="flex items-start gap-3">
          <Package className="mt-0.5 size-4 shrink-0 text-success" />
          <div>
            <p className="text-[11px] text-muted-foreground">Whitelisted category</p>
            <p className="mt-1 text-sm font-semibold">{parcel.category}</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Declared value · {formatINR(parcel.value)}
        </p>
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <CalendarDays className="size-4" /> Travel window · {parcel.window}
      </div>
      <div className="mt-5 flex items-end justify-between gap-4 border-t pt-5">
        <div>
          <p className="text-[11px] text-muted-foreground">Weight</p>
          <p className="mt-1 font-display text-lg font-bold">{parcel.weight} kg</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-muted-foreground">Sender escrow</p>
          <p className="mt-1 font-display text-xl font-extrabold text-success">
            {formatINR(parcel.fee)}
          </p>
        </div>
      </div>
      <Button
        onClick={onAction}
        variant="outline"
        className="mt-5 w-full rounded-xl group-hover:border-success group-hover:bg-success-soft group-hover:text-success"
      >
        Offer baggage & view flow <ArrowRight />
      </Button>
    </article>
  );
}
