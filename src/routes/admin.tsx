import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Package, Plane, XCircle } from "lucide-react";
import { SiteShell } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { fetchPending, reviewListing } from "@/routes/api/admin";
import { formatPilotDate, formatINR } from "@/lib/carrybridge-data";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({ component: AdminPage });

type TravelerRow = {
  id: string;
  origin: string;
  destination: string;
  departure_date: string;
  available_weight_kg: number;
  arrival_window: string;
  expected_payout_inr: number;
  contact_email: string | null;
  contact_whatsapp: string | null;
  created_at: string;
};

type ParcelRow = {
  id: string;
  origin: string;
  destination: string;
  travel_start: string;
  travel_end: string;
  weight_kg: number;
  category: string;
  declared_value_inr: number;
  photo_path: string;
  contact_email: string | null;
  contact_whatsapp: string | null;
  created_at: string;
};

function AdminPage() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [travelers, setTravelers] = useState<TravelerRow[]>([]);
  const [parcels, setParcels] = useState<ParcelRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  // Check the signed-in user is the admin email set in env
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const email = data.user?.email ?? "";
      const adminEmail = import.meta.env["VITE_ADMIN_EMAIL"] ?? "";
      if (!adminEmail || email !== adminEmail) {
        setAuthorized(false);
        return;
      }
      setAuthorized(true);
      load();
    });
  }, []);

  async function load() {
    setLoading(true);
    try {
      const result = await fetchPending();
      setTravelers(result.travelers as TravelerRow[]);
      setParcels(result.parcels as ParcelRow[]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load pending listings.");
    } finally {
      setLoading(false);
    }
  }

  async function review(
    table: "traveler_listings" | "parcel_requests",
    id: string,
    action: "approved" | "rejected",
  ) {
    setBusy(id);
    try {
      await reviewListing({ data: { table, id, action } });
      toast.success(`${action === "approved" ? "Approved ✓" : "Rejected"}`);
      // Remove from local list immediately
      if (table === "traveler_listings") {
        setTravelers((prev) => prev.filter((r) => r.id !== id));
      } else {
        setParcels((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusy(null);
    }
  }

  if (authorized === null) {
    return (
      <SiteShell>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      </SiteShell>
    );
  }

  if (!authorized) {
    return (
      <SiteShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Access denied</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            This page is only accessible to the CarryBridge admin account.
          </p>
        </div>
      </SiteShell>
    );
  }

  const total = travelers.length + parcels.length;

  return (
    <SiteShell>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Admin review</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading ? "Loading…" : `${total} submission${total !== 1 ? "s" : ""} pending review`}
            </p>
          </div>
          <Button variant="outline" onClick={load} disabled={loading} className="rounded-xl">
            {loading ? <Loader2 className="size-4 animate-spin" /> : "Refresh"}
          </Button>
        </div>

        {/* Traveler listings */}
        <section className="mt-10">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Plane className="size-5 text-success" /> Traveler listings
            <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
              {travelers.length}
            </span>
          </h2>

          {travelers.length === 0 && !loading ? (
            <p className="mt-4 text-sm text-muted-foreground">No pending traveler listings.</p>
          ) : (
            <div className="mt-4 flex flex-col gap-4">
              {travelers.map((row) => (
                <div key={row.id} className="rounded-2xl border bg-card p-5 shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="font-semibold">
                        {row.origin} → {row.destination}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Departs {formatPilotDate(row.departure_date)} · {row.available_weight_kg} kg
                        · Arrival {row.arrival_window}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Payout: {formatINR(row.expected_payout_inr)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {row.contact_email ?? row.contact_whatsapp ?? "No contact provided"}
                      </p>
                      <p className="text-[11px] text-muted-foreground/60">
                        Submitted {new Date(row.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="rounded-xl bg-success text-success-foreground hover:bg-success/90"
                        disabled={busy === row.id}
                        onClick={() => review("traveler_listings", row.id, "approved")}
                      >
                        {busy === row.id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="size-4" />
                        )}
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl border-destructive text-destructive hover:bg-destructive/10"
                        disabled={busy === row.id}
                        onClick={() => review("traveler_listings", row.id, "rejected")}
                      >
                        <XCircle className="size-4" /> Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Parcel requests */}
        <section className="mt-10">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Package className="size-5 text-success" /> Parcel requests
            <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
              {parcels.length}
            </span>
          </h2>

          {parcels.length === 0 && !loading ? (
            <p className="mt-4 text-sm text-muted-foreground">No pending parcel requests.</p>
          ) : (
            <div className="mt-4 flex flex-col gap-4">
              {parcels.map((row) => (
                <div key={row.id} className="rounded-2xl border bg-card p-5 shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="font-semibold">
                        {row.origin} → {row.destination}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Window {formatPilotDate(row.travel_start)} – {formatPilotDate(row.travel_end)}
                        {" "}· {row.weight_kg} kg
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Category: {row.category} · Value: {formatINR(row.declared_value_inr)}
                      </p>
                      {row.photo_path && (
                        <a
                          href={`${import.meta.env["VITE_SUPABASE_URL"]}/storage/v1/object/public/parcel-photos/${row.photo_path}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-success underline"
                        >
                          View item photo ↗
                        </a>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {row.contact_email ?? row.contact_whatsapp ?? "No contact provided"}
                      </p>
                      <p className="text-[11px] text-muted-foreground/60">
                        Submitted {new Date(row.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="rounded-xl bg-success text-success-foreground hover:bg-success/90"
                        disabled={busy === row.id}
                        onClick={() => review("parcel_requests", row.id, "approved")}
                      >
                        {busy === row.id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="size-4" />
                        )}
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl border-destructive text-destructive hover:bg-destructive/10"
                        disabled={busy === row.id}
                        onClick={() => review("parcel_requests", row.id, "rejected")}
                      >
                        <XCircle className="size-4" /> Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </SiteShell>
  );
}
