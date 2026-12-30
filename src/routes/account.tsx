import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ListingDialog } from "@/components/listing-dialog";
import { SiteShell } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/account")({ component: AccountPage });

type Item = {
  id: string;
  origin: string;
  destination: string;
  status: string;
  weight_kg?: number;
  travel_start?: string;
  travel_end?: string;
  available_weight_kg?: number;
  departure_date?: string;
};

async function loadOwn(table: "parcel_requests" | "traveler_listings", userId: string) {
  // user_id is not in the generated types until the database change is applied.
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .eq("user_id" as never, userId as never)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as unknown as Item[];
}

function ItemList({ title, items }: { title: string; items: Item[] }) {
  return (
    <section>
      <h2 className="font-display text-lg font-bold">
        {title} ({items.length})
      </h2>
      {items.length === 0 && <p className="mt-2 text-sm text-muted-foreground">Nothing yet.</p>}
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.id} className="rounded-xl border bg-card p-4 text-sm">
            <p className="font-semibold">
              {item.origin} → {item.destination}
            </p>
            <p className="text-muted-foreground">
              {item.departure_date ?? `${item.travel_start} to ${item.travel_end}`} ·{" "}
              {item.weight_kg ?? item.available_weight_kg} kg · {item.status}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AccountPage() {
  const [state, setState] = useState<"loading" | "signedOut" | "error" | "ready">("loading");
  const [email, setEmail] = useState("");
  const [parcels, setParcels] = useState<Item[]>([]);
  const [trips, setTrips] = useState<Item[]>([]);
  const [adding, setAdding] = useState<"sender" | "traveler" | null>(null);

  const load = useCallback(async () => {
    try {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (!user) return setState("signedOut");
      setEmail(user.email ?? "");
      const [p, t] = await Promise.all([
        loadOwn("parcel_requests", user.id),
        loadOwn("traveler_listings", user.id),
      ]);
      setParcels(p);
      setTrips(t);
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <SiteShell>
      <div className="mx-auto max-w-2xl space-y-8 px-4 py-12">
        <h1 className="font-display text-2xl font-extrabold">My account</h1>
        {state === "loading" && <p>Loading…</p>}
        {state === "signedOut" && <Link to="/login" className="underline">Sign in to see your account</Link>}
        {state === "error" && <p>We couldn’t load your submissions. Please try again later.</p>}
        {state === "ready" && (
          <>
            <p className="text-sm text-muted-foreground">{email}</p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => setAdding("traveler")}>Add my trip</Button>
              <Button variant="outline" onClick={() => setAdding("sender")}>Send a parcel</Button>
            </div>
            <ItemList title="My parcels" items={parcels} />
            <ItemList title="My trips" items={trips} />
          </>
        )}
      </div>
      {adding && (
        <ListingDialog
          kind={adding}
          open
          {...(adding === "traveler" && { defaultDestination: "VTZ" })}
          onOpenChange={(open) => {
            if (!open) {
              setAdding(null);
              void load();
            }
          }}
        />
      )}
    </SiteShell>
  );
}
