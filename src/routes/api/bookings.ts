import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export interface BookingRow {
  id: string;
  status: string;
  weight_kg: number;
  created_at: string;
  sender_id: string;
  traveler_id: string;
  request_id: string;
  listing_id: string;
  parcel_requests: {
    origin: string;
    destination: string;
    travel_start: string;
    travel_end: string;
    weight_kg: number;
    category: string;
    declared_value_inr: number;
  } | null;
  traveler_listings: {
    departure_date: string;
    arrival_window: string;
    expected_payout_inr: number;
  } | null;
}

export const fetchMyBookings = createServerFn({ method: "GET" })
  .validator(z.object({ token: z.string() }))
  .handler(async ({ data: input }) => {
    const { data: { user }, error: authError } = await supabase.auth.getUser(input.token);
    if (authError || !user) throw new Error("Not signed in.");

    const { data: rows, error } = await supabase
      .from("bookings")
      .select(`
        id, status, weight_kg, created_at, sender_id, traveler_id, request_id, listing_id,
        parcel_requests ( origin, destination, travel_start, travel_end, weight_kg, category, declared_value_inr ),
        traveler_listings ( departure_date, arrival_window, expected_payout_inr )
      `)
      .or(`sender_id.eq.${user.id},traveler_id.eq.${user.id}`)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return { bookings: (rows ?? []) as BookingRow[], userId: user.id };
  });

export const advanceBooking = createServerFn({ method: "POST" })
  .validator(z.object({
    bookingId: z.string().uuid(),
    toStatus: z.enum(["accepted", "inspected", "sealed", "cancelled", "disputed"]),
  }))
  .handler(async ({ data }) => {
    const { error } = await supabase.rpc("advance_booking", {
      p_id: data.bookingId,
      p_to: data.toStatus,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const fetchMyParcels = createServerFn({ method: "GET" })
  .validator(z.object({ token: z.string() }))
  .handler(async ({ data: input }) => {
    const { data: { user }, error: authError } = await supabase.auth.getUser(input.token);
    if (authError || !user) throw new Error("Not signed in.");

    const { data: rows, error } = await supabase
      .from("parcel_requests")
      .select("id, origin, destination, weight_kg, category, declared_value_inr, travel_start, travel_end")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return (rows ?? []) as {
      id: string;
      origin: string;
      destination: string;
      weight_kg: number;
      category: string;
      declared_value_inr: number;
      travel_start: string;
      travel_end: string;
    }[];
  });
