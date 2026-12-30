-- Drop RLS policies that reference weight columns before altering their types
drop policy if exists "Visitors can submit parcels for review" on public.parcel_requests;
drop policy if exists "Visitors can submit baggage for review" on public.traveler_listings;

create extension if not exists pgcrypto with schema extensions;

alter table parcel_requests add column if not exists user_id uuid default auth.uid() references auth.users;
alter table traveler_listings add column if not exists user_id uuid default auth.uid() references auth.users;

alter table parcel_requests alter column weight_kg type numeric(6,3);
alter table traveler_listings alter column available_weight_kg type numeric(6,3);

-- Recreate the RLS policies now that the column types are updated
create policy "Visitors can submit parcels for review" on public.parcel_requests
  for insert to anon, authenticated
  with check (
    status = 'pending_review'
    and weight_kg in (5, 10)
    and declared_value_inr >= 0
    and (
      (origin  in ('AUH','DXB','DWC','SHJ','RKT','AAN','FJR') and destination in ('COK','HYD','MAA','BLR','BOM','DEL','VGA','VTZ'))
      or
      (destination in ('AUH','DXB','DWC','SHJ','RKT','AAN','FJR') and origin  in ('COK','HYD','MAA','BLR','BOM','DEL','VGA','VTZ'))
    )
  );

create policy "Visitors can submit baggage for review" on public.traveler_listings
  for insert to anon, authenticated
  with check (
    status = 'pending_review'
    and available_weight_kg in (5, 10)
    and expected_payout_inr >= 0
    and (
      (origin  in ('AUH','DXB','DWC','SHJ','RKT','AAN','FJR') and destination in ('COK','HYD','MAA','BLR','BOM','DEL','VGA','VTZ'))
      or
      (destination in ('AUH','DXB','DWC','SHJ','RKT','AAN','FJR') and origin  in ('COK','HYD','MAA','BLR','BOM','DEL','VGA','VTZ'))
    )
  );

create table bookings (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references parcel_requests,
  listing_id uuid not null references traveler_listings,
  sender_id uuid not null references auth.users,
  traveler_id uuid not null references auth.users,
  weight_kg numeric(6,3) not null check (weight_kg > 0),
  status text not null default 'requested' check (status in
    ('requested','accepted','inspected','sealed','delivered','cancelled','disputed')),
  created_at timestamptz not null default now()
);
-- One live booking per parcel.
create unique index one_live_booking on bookings (request_id) where status <> 'cancelled';

create table booking_events (
  id bigint generated always as identity primary key,
  booking_id uuid not null references bookings,
  actor uuid, status text not null, at timestamptz not null default now()
);
create table booking_pins (
  booking_id uuid primary key references bookings,
  pin_hash text not null, attempts int not null default 0, expires_at timestamptz not null
);

alter table bookings enable row level security;
alter table booking_events enable row level security;
alter table booking_pins enable row level security; -- no policy: no direct access
create policy own_bookings on bookings for select to authenticated
  using (auth.uid() in (sender_id, traveler_id));
create policy own_events on booking_events for select to authenticated
  using (exists (select 1 from bookings b where b.id = booking_id));

create function log_booking() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into booking_events (booking_id, actor, status) values (new.id, auth.uid(), new.status);
  return new;
end $$;
create trigger booking_log after insert or update of status on bookings
  for each row execute function log_booking();

create function create_booking(p_request uuid, p_listing uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare r parcel_requests; l traveler_listings; used numeric; result uuid;
begin
  select * into r from parcel_requests where id = p_request and user_id = auth.uid() for update;
  if not found or r.status <> 'approved' then raise exception 'Parcel not available'; end if;
  -- A repeated tap or retry returns the existing booking.
  select id into result from bookings where request_id = p_request and status <> 'cancelled';
  if found then return result; end if;
  -- Lock the listing so two senders cannot take the same kilos.
  select * into l from traveler_listings where id = p_listing for update;
  if not found or l.status <> 'approved' or l.user_id is null or l.user_id = r.user_id
    then raise exception 'Listing not available'; end if;
  if l.origin <> r.origin or l.destination <> r.destination
     or l.departure_date not between r.travel_start and r.travel_end
     or l.departure_date < current_date
    then raise exception 'Route or date does not match'; end if;
  select coalesce(sum(weight_kg), 0) into used from bookings
    where listing_id = p_listing and status <> 'cancelled';
  if used + r.weight_kg > l.available_weight_kg then raise exception 'Not enough space left'; end if;
  insert into bookings (request_id, listing_id, sender_id, traveler_id, weight_kg)
    values (r.id, l.id, r.user_id, l.user_id, r.weight_kg) returning id into result;
  return result;
end $$;

create function advance_booking(p_id uuid, p_to text) returns void
language plpgsql security definer set search_path = public as $$
declare b bookings; traveler boolean;
begin
  select * into b from bookings where id = p_id and auth.uid() in (sender_id, traveler_id) for update;
  if not found then raise exception 'Booking not found'; end if;
  if b.status = p_to then return; end if;
  traveler := auth.uid() = b.traveler_id;
  if not coalesce(
       (traveler and (b.status, p_to) in (('requested','accepted'), ('accepted','inspected'), ('inspected','sealed')))
    or (p_to = 'cancelled' and b.status in ('requested','accepted','inspected'))
    or (p_to = 'disputed' and b.status = 'sealed'), false)
    then raise exception 'That step is not allowed'; end if;
  update bookings set status = p_to where id = p_id;
end $$;

-- The sender gets the PIN once and passes it to the recipient.
create function issue_pin(p_id uuid) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare pin text;
begin
  perform 1 from bookings where id = p_id and sender_id = auth.uid() and status = 'sealed' for update;
  if not found then raise exception 'PIN not available'; end if;
  pin := lpad((('x' || encode(gen_random_bytes(3), 'hex'))::bit(24)::int % 10000)::text, 4, '0');
  -- Reissuing does not reset the attempt count.
  insert into booking_pins values (p_id, crypt(pin, gen_salt('bf')), 0, now() + interval '7 days')
    on conflict (booking_id) do update set pin_hash = excluded.pin_hash, expires_at = excluded.expires_at;
  return pin;
end $$;

-- Returns false rather than raising, so that failed attempts are saved.
create function verify_pin(p_id uuid, p_pin text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare p booking_pins;
begin
  perform 1 from bookings where id = p_id and traveler_id = auth.uid() and status = 'sealed' for update;
  if not found then return false; end if;
  select * into p from booking_pins where booking_id = p_id;
  if not found or p.attempts >= 5 or p.expires_at < now() then return false; end if;
  if crypt(p_pin, p.pin_hash) is distinct from p.pin_hash then
    update booking_pins set attempts = attempts + 1 where booking_id = p_id;
    return false;
  end if;
  update bookings set status = 'delivered' where id = p_id;
  return true;
end $$;

revoke execute on function log_booking(), create_booking(uuid,uuid), advance_booking(uuid,text),
  issue_pin(uuid), verify_pin(uuid,text) from public, anon;
grant execute on function create_booking(uuid,uuid), advance_booking(uuid,text),
  issue_pin(uuid), verify_pin(uuid,text) to authenticated;
alter publication supabase_realtime add table bookings;
