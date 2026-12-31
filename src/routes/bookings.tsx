import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Loader2,
  LockKeyhole,
  Package,
  PackageCheck,
  Plane,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { SiteShell } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { advanceBooking, fetchMyBookings, type BookingRow } from "@/routes/api/bookings";
import { fetchMyListings } from "@/routes/api/matches";
import { formatINR, formatPilotDate } from "@/lib/carrybridge-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/bookings")({ component: BookingsPage });

const STATUS_STEPS = ["requested", "accepted", "inspected", "sealed", "delivered"] as const;

const STATUS_META: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  requested:  { label: "Awaiting traveler",   icon: Clock3,       color: "text-warning" },
  accepted:   { label: "Accepted",             icon: CheckCircle2, color: "text-success" },
  inspected:  { label: "Inspected",            icon: PackageCheck, color: "text-success" },
  sealed:     { label: "Sealed & in transit",  icon: LockKeyhole,  color: "text-success" },
  delivered:  { label: "Delivered",            icon: ShieldCheck,  color: "text-success" },
  cancelled:  { label: "Cancelled",            icon: XCircle,      color: "text-destructive" },
  disputed:   { label: "Disputed",             icon: XCircle,      color: "text-destructive" },
};

// What action a traveler can take from each status
const TRAVELER_NEXT: Record<string, { label: string; to: "accepted" | "inspected" | "sealed" } | null> = {
  requested: { label: "Accept booking",    to: "accepted" },
  accepted:  { label: "Mark as inspected", to: "inspected" },
  inspected: { label: "Mark as sealed",    to: "sealed" },
  sealed:    null,
  delivered: null,
};

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    pending_review: { label: "Under review",  cls: "bg-amber-50 text-amber-700" },
    approved:       { label: "Approved ✓",     cls: "bg-emerald-50 text-emerald-700" },
    rejected:       { label: "Rejected",       cls: "bg-red-50 text-red-600" },
  };
  const s = map[status] ?? { label: status, cls: "bg-muted text-muted-foreground" };
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", s.cls)}>
      {s.label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? STATUS_META["requested"]!;
  const Icon = meta.icon;
  return (
    <span className={cn("flex items-center gap-1.5 text-xs font-semibold", meta.color)}>
      <Icon className="size-3.5" /> {meta.label}
    </span>
  );
}

function StepBar({ status }: { status: string }) {
  const idx = STATUS_STEPS.indexOf(status as (typeof STATUS_STEPS)[number]);
  if (idx === -1) return null;
  return (
    <div className="mt-3 flex gap-1">
      {STATUS_STEPS.map((s, i) => (
        <div
          key={s}
          className={cn(
            "h-1.5 flex-1 rounded-full",
            i <= idx ? "bg-success" : "bg-muted",
          )}
        />
      ))}
    </div>
  );
}

function BookingCard({
  booking,
  userId,
  onAction,
}: {
  booking: BookingRow;
  userId: string;
  onAction: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const isTraveler = booking.traveler_id === userId;
  const parcel = booking.parcel_requests;
  const listing = booking.traveler_listings;
  const escrow = Math.round(booking.weight_kg * 200);
  const nextAction = isTraveler ? TRAVELER_NEXT[booking.status] : null;

  async function handleAdvance(toStatus: "accepted" | "inspected" | "sealed" | "cancelled" | "disputed") {
    setBusy(true);
    try {
      await advanceBooking({ data: { bookingId: booking.id, toStatus } });
      toast.success("Booking updated.");
      onAction();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="rounded-3xl border bg-card p-5 shadow-card sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
            {isTraveler ? "You are the traveler" : "You are the sender"}
          </p>
          <p className="mt-1 font-display text-lg font-bold">
            {parcel?.origin ?? "—"} → {parcel?.destination ?? "—"}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <StepBar status={booking.status} />

      {/* Details grid */}
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div>
          <p className="text-[11px] text-muted-foreground">Departure</p>
          <p className="mt-0.5 font-semibold">
            {listing?.departure_date ? formatPilotDate(listing.departure_date) : "—"}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-muted-foreground">Weight</p>
          <p className="mt-0.5 font-semibold">{booking.weight_kg} kg</p>
        </div>
        <div>
          <p className="text-[11px] text-muted-foreground">Category</p>
          <p className="mt-0.5 font-semibold truncate">{parcel?.category ?? "—"}</p>
        </div>
        <div>
          <p className="text-[11px] text-muted-foreground">Escrow</p>
          <p className="mt-0.5 font-semibold text-success">{formatINR(escrow)}</p>
        </div>
      </div>

      {/* Actions */}
      {(nextAction || booking.status === "requested" || booking.status === "accepted" || booking.status === "inspected") && (
        <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
          {nextAction && (
            <Button
              size="sm"
              className="rounded-xl bg-success text-success-foreground hover:bg-success/90"
              disabled={busy}
              onClick={() => handleAdvance(nextAction.to)}
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
              {nextAction.label}
            </Button>
          )}
          {["requested", "accepted", "inspected"].includes(booking.status) && (
            <Button
              size="sm"
              variant="outline"
              className="rounded-xl border-destructive text-destructive hover:bg-destructive/10"
              disabled={busy}
              onClick={() => handleAdvance("cancelled")}
            >
              Cancel
            </Button>
          )}
        </div>
      )}

      <p className="mt-3 text-[11px] text-muted-foreground">
        Booking ref: CB-{booking.id.slice(0, 8).toUpperCase()} ·{" "}
        {new Date(booking.created_at).toLocaleDateString()}
      </p>
    </article>
  );
}

function BookingsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [userId, setUserId] = useState("");
  const [myTravelerListings, setMyTravelerListings] = useState<any[]>([]);
  const [myParcelRequests, setMyParcelRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  async function load() {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setSignedIn(false); setLoading(false); return; }
      const [result, listings] = await Promise.all([
        fetchMyBookings({ data: { token: session.access_token } }),
        fetchMyListings({ data: { token: session.access_token } }),
      ]);
      setBookings(result.bookings);
      setUserId(result.userId);
      setMyTravelerListings(listings.travelers);
      setMyParcelRequests(listings.parcels);
      setSignedIn(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("Not signed in")) {
        setSignedIn(false);
      } else {
        toast.error("Could not load bookings.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const active = bookings.filter((b) => !["delivered", "cancelled", "disputed"].includes(b.status));
  const past = bookings.filter((b) => ["delivered", "cancelled", "disputed"].includes(b.status));

  if (signedIn === false) {
    return (
      <SiteShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Sign in to view your bookings</h1>
          <Button className="mt-6 rounded-xl" onClick={() => void navigate({ to: "/login" })}>
            Sign in
          </Button>
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">My bookings</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading ? "Loading…" : `${bookings.length} booking${bookings.length !== 1 ? "s" : ""}`}
            </p>
          </div>
          <Button variant="outline" onClick={load} disabled={loading} className="rounded-xl">
            {loading ? <Loader2 className="size-4 animate-spin" /> : "Refresh"}
          </Button>
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {!loading && (myTravelerListings.length > 0 || myParcelRequests.length > 0) && (
          <section className="mt-8">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.1em] text-muted-foreground">
              My submissions
            </h2>
            <div className="overflow-x-auto rounded-2xl border bg-card shadow-card">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                    <th className="px-4 py-3 text-left">Type</th>
                    <th className="px-4 py-3 text-left">Route</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-right">Weight</th>
                    <th className="px-4 py-3 text-left">Admin status</th>
                  </tr>
                </thead>
                <tbody>
                  {myTravelerListings.map((r, i) => (
                    <tr key={r.id} className={cn("border-b last:border-0", i % 2 === 1 && "bg-muted/20")}>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">Traveler listing</span>
                      </td>
                      <td className="px-4 py-3 font-semibold">{r.origin} → {r.destination}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatPilotDate(r.departure_date)}</td>
                      <td className="px-4 py-3 text-right font-semibold">{r.available_weight_kg} kg</td>
                      <td className="px-4 py-3">
                        <StatusPill status={r.status} />
                      </td>
                    </tr>
                  ))}
                  {myParcelRequests.map((r, i) => (
                    <tr key={r.id} className={cn("border-b last:border-0", (myTravelerListings.length + i) % 2 === 1 && "bg-muted/20")}>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Parcel request</span>
                      </td>
                      <td className="px-4 py-3 font-semibold">{r.origin} → {r.destination}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatPilotDate(r.travel_start)}</td>
                      <td className="px-4 py-3 text-right font-semibold">{r.weight_kg} kg</td>
                      <td className="px-4 py-3">
                        <StatusPill status={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {!loading && bookings.length > 0 && (
          <section className="mt-8 overflow-x-auto rounded-2xl border bg-card shadow-card">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  <th className="px-4 py-3 text-left">Ref</th>
                  <th className="px-4 py-3 text-left">Route</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-right">Weight</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b, i) => {
                  const isTraveler = b.traveler_id === userId;
                  const meta = STATUS_META[b.status] ?? STATUS_META["requested"]!;
                  const Icon = meta.icon;
                  return (
                    <tr key={b.id} className={cn("border-b last:border-0", i % 2 === 1 && "bg-muted/20")}>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        CB-{b.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {b.parcel_requests?.origin ?? "—"} → {b.parcel_requests?.destination ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {b.traveler_listings?.departure_date
                          ? formatPilotDate(b.traveler_listings.departure_date)
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">{b.weight_kg} kg</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          isTraveler ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700"
                        )}>
                          {isTraveler ? "Traveler" : "Sender"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn("flex items-center gap-1 text-xs font-semibold", meta.color)}>
                          <Icon className="size-3" /> {meta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        {!loading && bookings.length === 0 && (
          <div className="mt-12 rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
            <Package className="mx-auto size-10 text-muted-foreground" />
            <h2 className="mt-4 text-lg font-bold">No bookings yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Browse approved travelers and request a carry match to get started.
            </p>
            <Button asChild className="mt-6 rounded-xl">
              <Link to="/browse">Browse matches <ArrowRight /></Link>
            </Button>
          </div>
        )}

        {!loading && active.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.1em] text-muted-foreground">
              Active · {active.length}
            </h2>
            <div className="flex flex-col gap-4">
              {active.map((b) => (
                <BookingCard key={b.id} booking={b} userId={userId} onAction={load} />
              ))}
            </div>
          </section>
        )}

        {!loading && past.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.1em] text-muted-foreground">
              Past · {past.length}
            </h2>
            <div className="flex flex-col gap-4">
              {past.map((b) => (
                <BookingCard key={b.id} booking={b} userId={userId} onAction={load} />
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
