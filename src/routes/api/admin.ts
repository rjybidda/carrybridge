import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Use the admin client (service role) so RLS doesn't block status updates
async function getAdmin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

// ---------------------------------------------------------------------------
// fetchPending — all traveler_listings and parcel_requests awaiting review
// ---------------------------------------------------------------------------

export const fetchPending = createServerFn({ method: "GET" }).handler(async () => {
  const admin = await getAdmin();

  const [{ data: travelers, error: te }, { data: parcels, error: pe }] = await Promise.all([
    admin
      .from("traveler_listings")
      .select("*")
      .eq("status", "pending_review")
      .order("created_at", { ascending: false }),
    admin
      .from("parcel_requests")
      .select("*")
      .eq("status", "pending_review")
      .order("created_at", { ascending: false }),
  ]);

  if (te) throw new Error(te.message);
  if (pe) throw new Error(pe.message);

  return {
    travelers: travelers ?? [],
    parcels: parcels ?? [],
  };
});

// ---------------------------------------------------------------------------
// reviewListing — approve or reject a single listing
// ---------------------------------------------------------------------------

export const reviewListing = createServerFn({ method: "POST" })
  .validator(
    z.object({
      table: z.enum(["traveler_listings", "parcel_requests"]),
      id: z.string().uuid(),
      action: z.enum(["approved", "rejected"]),
    }),
  )
  .handler(async ({ data }) => {
    const admin = await getAdmin();
    const { error } = await admin
      .from(data.table)
      .update({ status: data.action })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
