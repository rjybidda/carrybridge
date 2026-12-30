import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, LockKeyhole, Loader2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatINR, formatPilotDate } from "@/lib/carrybridge-data";
import { fetchMyParcels, } from "@/routes/api/bookings";
import { requestMatch } from "@/routes/api/matches";
import type { LiveTraveler } from "@/routes/api/matches";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface RequestMatchDialogProps {
  traveler: LiveTraveler;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type MyParcel = {
  id: string;
  origin: string;
  destination: string;
  weight_kg: number;
  category: string;
  declared_value_inr: number;
  travel_start: string;
  travel_end: string;
};

export function RequestMatchDialog({ traveler, open, onOpenChange }: RequestMatchDialogProps) {
  const navigate = useNavigate();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [parcels, setParcels] = useState<MyParcel[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { setSignedIn(false); return; }
      setSignedIn(true);
      setLoading(true);
      fetchMyParcels({ data: { token: session.access_token } })
        .then((rows) => {
          // Filter to parcels that match this traveler's route
          const compatible = rows.filter(
            (p) =>
              p.origin === traveler.origin &&
              p.destination === traveler.destination &&
              p.travel_start <= traveler.departure_date &&
              p.travel_end >= traveler.departure_date &&
              p.weight_kg <= traveler.available_weight_kg,
          );
          setParcels(compatible);
          if (compatible.length > 0) setSelected(compatible[0]!.id);
        })
        .catch(() => toast.error("Could not load your parcels."))
        .finally(() => setLoading(false));
    });
  }, [open, traveler]);

  const selectedParcel = parcels.find((p) => p.id === selected);
  const escrow = selectedParcel
    ? Math.round(selectedParcel.weight_kg * 200)
    : Math.round(traveler.available_weight_kg * 200);

  async function handleRequest() {
    if (!selected) return;
    setSubmitting(true);
    try {
      const { bookingId } = await requestMatch({
        data: { parcelRequestId: selected, travelerListingId: traveler.id },
      });
      toast.success("Booking request sent! The traveler will be notified.");
      onOpenChange(false);
      void navigate({ to: "/bookings" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create booking.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl p-0 sm:max-w-lg">
        <div className="border-b bg-primary px-6 py-5 text-primary-foreground">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-success">
            Request a carry match
          </p>
          <DialogHeader className="mt-2">
            <DialogTitle className="text-lg text-primary-foreground">
              {traveler.origin} → {traveler.destination}
            </DialogTitle>
            <DialogDescription className="text-primary-foreground/60">
              {formatPilotDate(traveler.departure_date)} · {traveler.available_weight_kg} kg available
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-5 p-6">
          {signedIn === false && (
            <div className="rounded-2xl border bg-muted p-4 text-center text-sm">
              <p className="font-semibold">Sign in to request a match</p>
              <Button
                className="mt-3 rounded-xl"
                onClick={() => { onOpenChange(false); void navigate({ to: "/login" }); }}
              >
                Sign in
              </Button>
            </div>
          )}

          {signedIn === true && loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          )}

          {signedIn === true && !loading && parcels.length === 0 && (
            <div className="rounded-2xl border bg-muted p-4 text-sm">
              <p className="font-semibold">No compatible approved parcels</p>
              <p className="mt-1 text-muted-foreground">
                You need an approved parcel request matching this route and date window.
                Submit one from the Browse page and wait for admin approval.
              </p>
              <Button
                variant="outline"
                className="mt-3 rounded-xl"
                onClick={() => { onOpenChange(false); void navigate({ to: "/browse", search: { intent: "sender" } }); }}
              >
                <Package /> Submit a parcel
              </Button>
            </div>
          )}

          {signedIn === true && !loading && parcels.length > 0 && (
            <>
              <div>
                <p className="mb-2 text-sm font-semibold">Select your parcel</p>
                <div className="flex flex-col gap-2">
                  {parcels.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelected(p.id)}
                      className={`rounded-2xl border p-4 text-left text-sm transition-colors ${
                        selected === p.id
                          ? "border-success bg-success-soft"
                          : "bg-card hover:bg-muted"
                      }`}
                    >
                      <p className="font-semibold">{p.category}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {p.weight_kg} kg · {formatPilotDate(p.travel_start)} – {formatPilotDate(p.travel_end)}
                        · Value {formatINR(p.declared_value_inr)}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-success-soft p-4">
                <LockKeyhole className="size-5 shrink-0 text-success" />
                <div>
                  <p className="text-sm font-semibold text-success">
                    Escrow amount: {formatINR(escrow)}
                  </p>
                  <p className="mt-0.5 text-xs text-success/75">
                    Held securely until PIN-confirmed delivery. Not charged yet.
                  </p>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                By requesting, you agree the traveler must inspect and approve your item before
                the handoff. No payment is collected until both parties confirm.
              </p>

              <Button
                className="h-11 w-full rounded-xl"
                disabled={!selected || submitting}
                onClick={handleRequest}
              >
                {submitting ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight />}
                {submitting ? "Sending request…" : "Send match request"}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
