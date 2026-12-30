CREATE TABLE public.waitlist_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  corridor text NOT NULL,
  email text,
  whatsapp text,
  CONSTRAINT waitlist_contact_required CHECK (email IS NOT NULL OR whatsapp IS NOT NULL)
);
GRANT INSERT ON public.waitlist_entries TO anon, authenticated;
GRANT ALL ON public.waitlist_entries TO service_role;
ALTER TABLE public.waitlist_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can join corridor waitlists" ON public.waitlist_entries FOR INSERT TO anon, authenticated WITH CHECK (corridor IN ('trains-rjy-bza', 'buses') AND (email IS NOT NULL OR whatsapp IS NOT NULL));

CREATE TABLE public.parcel_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'pending_review',
  origin text NOT NULL DEFAULT 'AUH',
  destination text NOT NULL,
  travel_start date NOT NULL,
  travel_end date NOT NULL,
  weight_kg integer NOT NULL,
  category text NOT NULL,
  declared_value_inr numeric(10,2) NOT NULL,
  photo_path text NOT NULL,
  contact_email text,
  contact_whatsapp text
);
GRANT INSERT ON public.parcel_requests TO anon, authenticated;
GRANT ALL ON public.parcel_requests TO service_role;
ALTER TABLE public.parcel_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can submit parcels for review" ON public.parcel_requests FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending_review' AND origin = 'AUH' AND weight_kg IN (5, 10) AND declared_value_inr >= 0);

CREATE TABLE public.traveler_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'pending_review',
  origin text NOT NULL DEFAULT 'AUH',
  destination text NOT NULL,
  departure_date date NOT NULL,
  available_weight_kg integer NOT NULL,
  arrival_window text NOT NULL,
  expected_payout_inr integer NOT NULL,
  contact_email text,
  contact_whatsapp text
);
GRANT INSERT ON public.traveler_listings TO anon, authenticated;
GRANT ALL ON public.traveler_listings TO service_role;
ALTER TABLE public.traveler_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can submit baggage for review" ON public.traveler_listings FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending_review' AND origin = 'AUH' AND available_weight_kg IN (5, 10) AND expected_payout_inr >= 0);

CREATE POLICY "Pilot users can add parcel photos" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'parcel-photos');