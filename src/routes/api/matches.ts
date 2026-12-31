import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

// ---------------------------------------------------------------------------
// Types returned to the browse page
// ---------------------------------------------------------------------------

export interface LiveTraveler {
  id: string;
  origin: string;
  destination: string;
  departure_date: string;
  available_weight_kg: number;
  arrival_window: string;
  expected_payout_inr: number;
  contact_email: string | null;
  contact_whatsapp: string | null;
  status: string;
  created_at: string;
}

export interface LiveParcel {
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
  status: string;
  created_at: string;
}

// ---------------------------------------------------------------------------
// fetchTravelers — approved traveler listings, optionally filtered
// ---------------------------------------------------------------------------

export const fetchTravelers = createServerFn({ method: "GET" })
  .validator(
    z.object({
      origin: z.string().optional(),
      destination: z.string().optional(),
      date: z.string().optional(),
      weight: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    let query = supabase
      .from("traveler_listings")
      .select("*")
      .eq("status", "approved")
      .order("departure_date", { ascending: true });

    if (data.origin && data.origin !== "ALL") query = query.eq("origin", data.origin);
    if (data.destination && data.destination !== "ALL")
      query = query.eq("destination", data.destination);
    if (data.date) query = query.gte("departure_date", data.date);
    if (data.weight && data.weight !== "ALL")
      query = query.gte("available_weight_kg", Number(data.weight));

    const { data: rows, error } = await query;
    if (error) throw new Error(error.message);
    return (rows ?? []) as LiveTraveler[];
  });

// ---------------------------------------------------------------------------
// fetchParcels — approved parcel requests, optionally filtered
// ---------------------------------------------------------------------------

export const fetchParcels = createServerFn({ method: "GET" })
  .validator(
    z.object({
      origin: z.string().optional(),
      destination: z.string().optional(),
      date: z.string().optional(),
      weight: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    let query = supabase
      .from("parcel_requests")
      .select("*")
      .eq("status", "approved")
      .order("travel_start", { ascending: true });

    if (data.origin && data.origin !== "ALL") query = query.eq("origin", data.origin);
    if (data.destination && data.destination !== "ALL")
      query = query.eq("destination", data.destination);
    if (data.date) query = query.gte("travel_end", data.date);
    if (data.weight && data.weight !== "ALL")
      query = query.lte("weight_kg", Number(data.weight));

    const { data: rows, error } = await query;
    if (error) throw new Error(error.message);
    return (rows ?? []) as LiveParcel[];
  });

// ---------------------------------------------------------------------------
// fetchMyListings — traveler_listings and parcel_requests submitted by the user
// ---------------------------------------------------------------------------

export const fetchMyListings = createServerFn({ method: "GET" })
  .validator(z.object({ token: z.string() }))
  .handler(async ({ data: input }) => {
    const { data: { user }, error: authError } = await supabase.auth.getUser(input.token);
    if (authError || !user) throw new Error("Not signed in.");

    const [{ data: travelers, error: te }, { data: parcels, error: pe }] = await Promise.all([
      supabase
        .from("traveler_listings")
        .select("id, origin, destination, departure_date, available_weight_kg, status, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("parcel_requests")
        .select("id, origin, destination, travel_start, weight_kg, category, status, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

    if (te) throw new Error(te.message);
    if (pe) throw new Error(pe.message);
    return { travelers: travelers ?? [], parcels: parcels ?? [] };
  });

// ---------------------------------------------------------------------------
// requestMatch — sender requests to carry with a specific traveler listing
// Calls the create_booking() DB function already defined in db/bookings.sql
// ---------------------------------------------------------------------------

export const requestMatch = createServerFn({ method: "POST" })
  .validator(
    z.object({
      parcelRequestId: z.string().uuid(),
      travelerListingId: z.string().uuid(),
    }),
  )
  .handler(async ({ data }) => {
    const { data: bookingId, error } = await supabase.rpc("create_booking", {
      p_request: data.parcelRequestId,
      p_listing: data.travelerListingId,
    });
    if (error) throw new Error(error.message);
    return { bookingId: bookingId as string };
  });
