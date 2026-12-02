-- Réservation directe + cartes cadeaux (PhotoSurf Pays Basque)
-- All public access goes through server functions that use the service role.
-- Tables have RLS enabled with no anon/authenticated policies on purpose.

create extension if not exists btree_gist;
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Settings (single row, editable by Thom from /admin)
-- ---------------------------------------------------------------------------
create table public.booking_settings (
  id smallint primary key default 1 check (id = 1),
  timezone text not null default 'Europe/Paris',
  online_booking_enabled boolean not null default false,  -- public switch, off until go-live
  hold_minutes integer not null default 35 check (hold_minutes between 31 and 120),  -- Stripe Checkout needs >= 30 min
  min_notice_hours integer not null default 24 check (min_notice_hours >= 0),
  horizon_days integer not null default 60 check (horizon_days between 7 and 365),
  buffer_minutes integer not null default 30 check (buffer_minutes >= 0),
  max_participants integer not null default 3 check (max_participants between 1 and 20),
  gift_card_validity_months integer not null default 12 check (gift_card_validity_months between 1 and 36),
  -- 'booking': the code must be used (slot booked) before expiry
  -- 'session': the session itself must take place before expiry
  gift_card_validity_basis text not null default 'booking' check (gift_card_validity_basis in ('booking', 'session')),
  weather_grace_days integer not null default 90 check (weather_grace_days >= 0),
  -- Club partnership: members get a discount on the session price (not on travel)
  -- with a code given by the club. No code = no online club discount.
  club_name text not null default 'Anglet Surf Club',
  club_discount_percent integer not null default 50 check (club_discount_percent between 0 and 90),
  club_code text,
  -- Geographic grouping: once a sector is booked for a day ('day') or a
  -- half-day ('half_day', split at half_day_split), only that sector is
  -- offered for the rest of the period. 'off' disables it.
  zone_lock text not null default 'half_day' check (zone_lock in ('off', 'half_day', 'day')),
  half_day_split time not null default '13:00',
  -- Travel supplement waived when Thom is already in the sector that period.
  group_travel_free boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into public.booking_settings (id) values (1);

-- ---------------------------------------------------------------------------
-- Offers: one row per session type x shooting mode (grid of the redesign).
-- Every session is sold as the full pack (photos + video); no add-ons.
-- Sport sessions take a deposit; family and group sessions are paid in full
-- (deposit_cents = price_cents).
-- An offer cannot be sold while its price, duration or deposit is missing.
-- ---------------------------------------------------------------------------
create table public.offers (
  id text primary key,
  mode text not null check (mode in ('plage', 'eau')),
  deliverables text not null default 'photos_video' check (deliverables in ('photos', 'video', 'photos_video', 'au_choix')),
  category text not null default 'sportif' check (category in ('sportif', 'famille', 'groupes')),
  session text not null default '',
  max_participants integer check (max_participants between 1 and 20),
  label text not null,
  duration_minutes integer check (duration_minutes between 15 and 480),
  price_cents integer check (price_cents >= 0),
  deposit_cents integer check (deposit_cents >= 0),
  extra_participant_cents integer not null default 0 check (extra_participant_cents >= 0),
  bookable boolean not null default true,
  giftable boolean not null default true,
  active boolean not null default false,
  sort integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint deposit_not_above_price check (deposit_cents is null or price_cents is null or deposit_cents <= price_cents),
  constraint active_offer_is_configured check (
    not active or (duration_minutes is not null and price_cents is not null and deposit_cents is not null)
  )
);

-- Grid announced for the redesign (16/11/2026), full pack photos + video.
-- Sport: 30 % deposit. Family and groups: paid in full when booking.
-- "Dans l'eau" = +30 EUR, except pregnancy in the water (450 EUR).
insert into public.offers (id, category, session, mode, label, duration_minutes, price_cents, deposit_cents, max_participants, active, sort) values
  ('surf-1h-plage',        'sportif', 'Surf · 1 h',          'plage', 'Surf 1 h · depuis la plage',          60, 12000, 3600, 4,  true, 10),
  ('surf-1h-eau',          'sportif', 'Surf · 1 h',          'eau',   'Surf 1 h · dans l''eau',              60, 15000, 4500, 4,  true, 11),
  ('surf-1h30-plage',      'sportif', 'Surf · 1 h 30',       'plage', 'Surf 1 h 30 · depuis la plage',       90, 17000, 5100, 4,  true, 12),
  ('surf-1h30-eau',        'sportif', 'Surf · 1 h 30',       'eau',   'Surf 1 h 30 · dans l''eau',           90, 20000, 6000, 4,  true, 13),
  ('sports-eau-plage',     'sportif', 'Sports d''eau · 1 h', 'plage', 'Body, paddle, natation, longe-côte, apnée · depuis la plage', 60, 12000, 3600, 4, true, 14),
  ('sports-eau-eau',       'sportif', 'Sports d''eau · 1 h', 'eau',   'Body, paddle, natation, longe-côte, apnée · dans l''eau',     60, 15000, 4500, 4, true, 15),
  ('couple-plage',         'famille', 'Couple · 1 h',        'plage', 'Couple 1 h · depuis la plage',        60, 18000, 18000, 2,  true, 20),
  ('couple-eau',           'famille', 'Couple · 1 h',        'eau',   'Couple 1 h · dans l''eau',            60, 21000, 21000, 2,  true, 21),
  ('grossesse-plage',      'famille', 'Grossesse',           'plage', 'Grossesse 1 h · depuis la plage',     60, 26000, 26000, 3,  true, 22),
  ('grossesse-eau',        'famille', 'Grossesse',           'eau',   'Grossesse 1 h 30 · dans l''eau',      90, 45000, 45000, 3,  true, 23),
  ('famille-plage',        'famille', 'Famille · 1 h',       'plage', 'Famille 1 h · depuis la plage',       60, 29000, 29000, 5,  true, 24),
  ('famille-eau',          'famille', 'Famille · 1 h',       'eau',   'Famille 1 h · dans l''eau',           60, 32000, 32000, 5,  true, 25),
  ('bebe-nageur-eau',      'famille', 'Bébé nageur · 1 h',   'eau',   'Bébé nageur 1 h · dans l''eau',       60, 29000, 29000, 4,  true, 26),
  ('groupe-plage',         'groupes', 'Team, EVJF, EVG, anniversaire · 1 h 30', 'plage', 'Groupe 1 h 30 · depuis la plage (jusqu''à 10)', 90, 35000, 35000, 10, true, 30),
  ('groupe-eau',           'groupes', 'Team, EVJF, EVG, anniversaire · 1 h 30', 'eau',   'Groupe 1 h 30 · dans l''eau (jusqu''à 10)',     90, 38000, 38000, 10, true, 31);

-- Commitment already made to a customer: 180 EUR gift card, video included.
-- Mode and duration must be confirmed by Thom; kept separate so it never changes
-- with the general price grid.
insert into public.offers (id, category, session, mode, deliverables, label, price_cents, deposit_cents, bookable, giftable, active, sort)
values ('cadeau-180-photos-video', 'sportif', 'Carte cadeau 180 €', 'plage', 'photos_video', 'Carte cadeau 180 € · Photos + vidéo', 18000, 0, false, true, false, 90);

-- ---------------------------------------------------------------------------
-- Travel supplement by area (the only extra ever charged). Included in
-- Anglet, Biarritz and Bayonne. Paid with the booking; for a gift card it is
-- paid on the day of the session.
-- ---------------------------------------------------------------------------
create table public.travel_zones (
  id text primary key,
  label text not null,
  supplement_cents integer not null default 0 check (supplement_cents >= 0),
  active boolean not null default true,
  sort integer not null default 0
);
insert into public.travel_zones (id, label, supplement_cents, sort) values
  ('anglet-biarritz-bayonne', 'Anglet, Biarritz, Bayonne', 0, 10),
  ('tarnos-ondres-boucau',    'Tarnos, Ondres, Boucau', 500, 20),
  ('bidart-labenne',          'Bidart, Labenne', 1000, 30),
  ('guethary-capbreton',      'Guéthary, Capbreton', 1500, 40),
  ('saint-jean-hossegor',     'Saint-Jean-de-Luz, Ciboure, Hossegor', 2000, 50),
  ('hendaye-seignosse',       'Hendaye, Seignosse', 3000, 60);

-- ---------------------------------------------------------------------------
-- Availability
-- ---------------------------------------------------------------------------
create table public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 1 and 7),   -- ISO: 1 = Monday
  start_time time not null,
  end_time time not null,
  step_minutes integer not null default 60 check (step_minutes between 15 and 240),
  mode text check (mode in ('plage', 'eau')),                  -- null = both modes
  valid_from date,
  valid_to date,
  active boolean not null default true,
  check (end_time > start_time)
);

create table public.blocked_periods (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  mode text check (mode in ('plage', 'eau')),                  -- null = everything
  reason text,
  check (ends_at > starts_at)
);

create table public.extra_slots (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  mode text check (mode in ('plage', 'eau')),
  unique (starts_at, mode)
);

-- ---------------------------------------------------------------------------
-- Gift cards
-- ---------------------------------------------------------------------------
create table public.gift_cards (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  offer_id text not null references public.offers(id),
  mode text not null check (mode in ('plage', 'eau')),
  deliverables text not null check (deliverables in ('photos', 'video', 'photos_video')),
  offer_label text not null,
  duration_minutes integer,
  price_cents integer not null,                -- amount paid (after club discount)
  club_discount_cents integer not null default 0 check (club_discount_cents >= 0),
  recipient_first_name text not null,
  buyer_email text not null,
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'active', 'redeemed', 'expired', 'cancelled')),
  stripe_session_id text unique,
  stripe_payment_intent text,
  purchased_at timestamptz,
  expires_at timestamptz,
  booking_id uuid,
  redeemed_at timestamptz,
  issued_manually boolean not null default false,
  card_sent_at timestamptz,                    -- e-mail with the printable card
  owner_notified_at timestamptz,               -- Thom notified of the sale
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Bookings. The exclusion constraint makes it impossible for two held or
-- confirmed bookings to overlap, whatever the number of concurrent requests.
-- ---------------------------------------------------------------------------
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  offer_id text not null references public.offers(id),
  mode text not null check (mode in ('plage', 'eau')),
  deliverables text not null check (deliverables in ('photos', 'video', 'photos_video')),
  offer_label text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  blocks_until timestamptz not null,           -- ends_at + buffer
  status text not null check (status in ('held', 'confirmed', 'expired', 'cancelled', 'cancelled_weather', 'paid_conflict')),
  hold_expires_at timestamptz,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  participants integer not null check (participants between 1 and 20),
  surf_level text not null,
  notes text,
  price_cents integer not null,
  deposit_cents integer not null,
  balance_cents integer not null,
  paid_cents integer not null default 0,
  gift_card_id uuid references public.gift_cards(id),
  zone_id text references public.travel_zones(id),
  travel_cents integer not null default 0 check (travel_cents >= 0),     -- included in price_cents
  club_discount_cents integer not null default 0 check (club_discount_cents >= 0),  -- already deducted
  stripe_session_id text unique,
  stripe_payment_intent text,
  spot text,                                   -- confirmed by Thom depending on conditions
  reschedule_count integer not null default 0,
  weather_reschedule_count integer not null default 0,
  manage_token uuid not null default gen_random_uuid(),
  confirmation_sent_at timestamptz,            -- confirmation e-mail claimed/sent
  owner_notified_at timestamptz,               -- Thom notified + Google Agenda event created
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  check (ends_at > starts_at),
  check (blocks_until >= ends_at),
  check (balance_cents = price_cents - deposit_cents or gift_card_id is not null),
  constraint no_double_booking exclude using gist (
    tstzrange(starts_at, blocks_until, '[)') with &&
  ) where (status in ('held', 'confirmed'))
);

alter table public.gift_cards
  add constraint gift_cards_booking_fk foreign key (booking_id) references public.bookings(id);

create index bookings_starts_at_idx on public.bookings (starts_at);
create index bookings_status_idx on public.bookings (status);

-- Stripe webhook idempotency: an event id is processed at most once.
create table public.stripe_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);

-- Admins (Thom) — Supabase Auth users allowed to use /admin.
create table public.admins (
  user_id uuid primary key,
  email text not null unique
);

alter table public.booking_settings enable row level security;
alter table public.offers enable row level security;
alter table public.travel_zones enable row level security;
alter table public.availability_rules enable row level security;
alter table public.blocked_periods enable row level security;
alter table public.extra_slots enable row level security;
alter table public.gift_cards enable row level security;
alter table public.bookings enable row level security;
alter table public.stripe_events enable row level security;
alter table public.admins enable row level security;

-- ---------------------------------------------------------------------------
-- Functions (service role only)
-- ---------------------------------------------------------------------------

-- Frees holds whose checkout was abandoned.
create or replace function public.expire_stale_holds() returns integer
language sql as $$
  with x as (
    update public.bookings set status = 'expired'
    where status = 'held' and hold_expires_at < now()
    returning 1
  ) select count(*)::integer from x;
$$;

-- Day or half-day of a session (Anglet time). Same as zonePeriod() in slots.ts.
create or replace function public.zone_period(p_starts_at timestamptz, s public.booking_settings) returns text
language sql stable as $$
  select to_char(p_starts_at at time zone s.timezone, 'YYYY-MM-DD')
    || case when s.zone_lock = 'half_day'
         then case when (p_starts_at at time zone s.timezone)::time < s.half_day_split then ' am' else ' pm' end
         else '' end;
$$;

-- Applies the sector grouping for a new session. Serialises bookings of the
-- same period so two customers in different sectors cannot both get the day.
-- Returns true when Thom is already in that sector during the period.
create or replace function public.check_zone_period(p_starts_at timestamptz, p_zone_id text, s public.booking_settings) returns boolean
language plpgsql as $$
declare
  v_period text;
begin
  if s.zone_lock = 'off' then
    return false;
  end if;
  v_period := public.zone_period(p_starts_at, s);
  perform pg_advisory_xact_lock(hashtext('zone-period:' || v_period));
  if exists (
    select 1 from public.bookings b
    where b.status in ('held', 'confirmed') and (b.status = 'confirmed' or b.hold_expires_at > now())
      and b.zone_id is not null and b.zone_id <> p_zone_id
      and public.zone_period(b.starts_at, s) = v_period
  ) and not exists (
    select 1 from public.bookings b
    where b.status in ('held', 'confirmed') and (b.status = 'confirmed' or b.hold_expires_at > now())
      and b.zone_id = p_zone_id and public.zone_period(b.starts_at, s) = v_period
  ) then
    raise exception 'ZONE_PERIOD_TAKEN' using errcode = 'P0001';
  end if;
  return exists (
    select 1 from public.bookings b
    where b.status in ('held', 'confirmed') and (b.status = 'confirmed' or b.hold_expires_at > now())
      and b.zone_id = p_zone_id and public.zone_period(b.starts_at, s) = v_period
  );
end $$;

-- Places a temporary hold on a slot for a deposit payment.
create or replace function public.hold_booking(
  p_offer_id text, p_deliverables text, p_starts_at timestamptz,
  p_name text, p_email text, p_phone text,
  p_participants integer, p_level text, p_notes text,
  p_zone_id text, p_club_code text
) returns public.bookings
language plpgsql as $$
declare
  o public.offers;
  s public.booking_settings;
  z public.travel_zones;
  b public.bookings;
  v_end timestamptz;
  v_discount integer := 0;
  v_travel integer;
  v_price integer;
  v_deposit integer;
begin
  select * into s from public.booking_settings where id = 1;
  select * into o from public.offers where id = p_offer_id;
  if o.id is null or not o.active or not o.bookable then
    raise exception 'OFFER_UNAVAILABLE' using errcode = 'P0001';
  end if;
  if p_participants < 1 or p_participants > coalesce(o.max_participants, s.max_participants) then
    raise exception 'PARTICIPANTS_OUT_OF_RANGE' using errcode = 'P0001';
  end if;
  if p_deliverables not in ('photos', 'video', 'photos_video') or (o.deliverables <> 'au_choix' and o.deliverables <> p_deliverables) then
    raise exception 'OFFER_UNAVAILABLE' using errcode = 'P0001';
  end if;
  if p_starts_at < now() + make_interval(hours => s.min_notice_hours) then
    raise exception 'SLOT_TOO_SOON' using errcode = 'P0001';
  end if;
  v_end := p_starts_at + make_interval(mins => o.duration_minutes);
  if exists (
    select 1 from public.blocked_periods bp
    where (bp.mode is null or bp.mode = o.mode)
      and tstzrange(bp.starts_at, bp.ends_at, '[)') && tstzrange(p_starts_at, v_end, '[)')
  ) then
    raise exception 'SLOT_BLOCKED' using errcode = 'P0001';
  end if;

  perform public.expire_stale_holds();

  select * into z from public.travel_zones where id = p_zone_id and active;
  if z.id is null then
    raise exception 'ZONE_UNAVAILABLE' using errcode = 'P0001';
  end if;
  if nullif(trim(p_club_code), '') is not null then
    if s.club_code is null or upper(trim(p_club_code)) <> upper(trim(s.club_code)) then
      raise exception 'CLUB_CODE_INVALID' using errcode = 'P0001';
    end if;
    v_discount := round(o.price_cents * s.club_discount_percent / 100.0);
  end if;
  v_travel := z.supplement_cents;
  if public.check_zone_period(p_starts_at, z.id, s) and s.group_travel_free then
    v_travel := 0;
  end if;
  -- Same formula as quote() in src/lib/booking/pricing.ts.
  v_price := o.price_cents - v_discount + v_travel;
  v_deposit := case when o.deposit_cents >= o.price_cents then v_price
                    else least(v_price, round(v_price * o.deposit_cents::numeric / o.price_cents)::integer) end;
  begin
    insert into public.bookings (
      offer_id, mode, deliverables, offer_label, starts_at, ends_at, blocks_until, status, hold_expires_at,
      customer_name, customer_email, customer_phone, participants, surf_level, notes,
      price_cents, deposit_cents, balance_cents, zone_id, travel_cents, club_discount_cents
    ) values (
      o.id, o.mode, p_deliverables, o.label, p_starts_at, v_end,
      v_end + make_interval(mins => s.buffer_minutes), 'held',
      now() + make_interval(mins => s.hold_minutes),
      p_name, lower(p_email), p_phone, p_participants, p_level, p_notes,
      v_price, v_deposit, v_price - v_deposit, z.id, v_travel, v_discount
    ) returning * into b;
  exception when exclusion_violation then
    raise exception 'SLOT_TAKEN' using errcode = 'P0001';
  end;
  return b;
end $$;

create or replace function public.attach_checkout_session(p_booking_id uuid, p_session_id text)
returns void language sql as $$
  update public.bookings set stripe_session_id = p_session_id where id = p_booking_id and status = 'held';
$$;

-- Called by the Stripe webhook when the deposit is paid. Idempotent:
-- returns (booking, newly_confirmed). A payment that arrives after the hold
-- expired confirms the slot if it is still free, otherwise flags it for Thom.
create or replace function public.confirm_booking_payment(
  p_session_id text, p_payment_intent text, p_amount_cents integer
) returns table (booking public.bookings, newly_confirmed boolean)
language plpgsql as $$
declare
  b public.bookings;
begin
  select * into b from public.bookings where stripe_session_id = p_session_id for update;
  if b.id is null then
    raise exception 'BOOKING_NOT_FOUND' using errcode = 'P0001';
  end if;
  if b.status in ('confirmed', 'paid_conflict', 'cancelled', 'cancelled_weather') then
    return query select b, false;
    return;
  end if;
  begin
    update public.bookings
      set status = 'confirmed', confirmed_at = now(), paid_cents = p_amount_cents,
          stripe_payment_intent = p_payment_intent, hold_expires_at = null
      where id = b.id returning * into b;
  exception when exclusion_violation then
    update public.bookings
      set status = 'paid_conflict', paid_cents = p_amount_cents, stripe_payment_intent = p_payment_intent
      where id = b.id returning * into b;
  end;
  return query select b, true;
end $$;

-- Abandoned / expired / failed checkout: frees the slot.
create or replace function public.release_booking(p_session_id text) returns void
language sql as $$
  update public.bookings set status = 'expired', hold_expires_at = null
  where stripe_session_id = p_session_id and status = 'held';
$$;

-- Gift card purchase -------------------------------------------------------
create or replace function public.activate_gift_card(
  p_session_id text, p_payment_intent text
) returns table (card public.gift_cards, newly_activated boolean)
language plpgsql as $$
declare
  c public.gift_cards;
  s public.booking_settings;
begin
  select * into s from public.booking_settings where id = 1;
  select * into c from public.gift_cards where stripe_session_id = p_session_id for update;
  if c.id is null then
    raise exception 'GIFT_CARD_NOT_FOUND' using errcode = 'P0001';
  end if;
  if c.status <> 'pending_payment' then
    return query select c, false;
    return;
  end if;
  update public.gift_cards
    set status = 'active', purchased_at = now(), stripe_payment_intent = p_payment_intent,
        expires_at = (now() at time zone s.timezone + make_interval(months => s.gift_card_validity_months)) at time zone s.timezone
    where id = c.id returning * into c;
  return query select c, true;
end $$;

-- Gift card redemption: books the slot and marks the code used in one
-- transaction, so a code can never book two sessions.
create or replace function public.redeem_gift_card(
  p_code text, p_starts_at timestamptz,
  p_name text, p_email text, p_phone text,
  p_participants integer, p_level text, p_notes text, p_zone_id text
) returns public.bookings
language plpgsql as $$
declare
  c public.gift_cards;
  z public.travel_zones;
  v_travel integer;
  o public.offers;
  s public.booking_settings;
  b public.bookings;
  v_end timestamptz;
  v_duration integer;
begin
  select * into s from public.booking_settings where id = 1;
  select * into c from public.gift_cards where code = upper(trim(p_code)) for update;
  if c.id is null or c.status in ('pending_payment', 'cancelled') then
    raise exception 'CODE_INVALID' using errcode = 'P0001';
  end if;
  if c.status = 'redeemed' then
    raise exception 'CODE_ALREADY_USED' using errcode = 'P0001';
  end if;
  if c.status = 'expired' or c.expires_at < now() then
    raise exception 'CODE_EXPIRED' using errcode = 'P0001';
  end if;
  if s.gift_card_validity_basis = 'session' and p_starts_at > c.expires_at then
    raise exception 'SESSION_AFTER_EXPIRY' using errcode = 'P0001';
  end if;
  select * into o from public.offers where id = c.offer_id;
  if p_participants < 1 or p_participants > coalesce(o.max_participants, s.max_participants) then
    raise exception 'PARTICIPANTS_OUT_OF_RANGE' using errcode = 'P0001';
  end if;
  if p_starts_at < now() + make_interval(hours => s.min_notice_hours) then
    raise exception 'SLOT_TOO_SOON' using errcode = 'P0001';
  end if;
  select * into z from public.travel_zones where id = p_zone_id and active;
  if z.id is null then
    raise exception 'ZONE_UNAVAILABLE' using errcode = 'P0001';
  end if;
  v_duration := coalesce(c.duration_minutes, o.duration_minutes);
  if v_duration is null then
    raise exception 'OFFER_NOT_CONFIGURED' using errcode = 'P0001';
  end if;
  v_end := p_starts_at + make_interval(mins => v_duration);
  if exists (
    select 1 from public.blocked_periods bp
    where (bp.mode is null or bp.mode = c.mode)
      and tstzrange(bp.starts_at, bp.ends_at, '[)') && tstzrange(p_starts_at, v_end, '[)')
  ) then
    raise exception 'SLOT_BLOCKED' using errcode = 'P0001';
  end if;

  perform public.expire_stale_holds();
  v_travel := z.supplement_cents;
  if public.check_zone_period(p_starts_at, z.id, s) and s.group_travel_free then
    v_travel := 0;
  end if;
  begin
    insert into public.bookings (
      offer_id, mode, deliverables, offer_label, starts_at, ends_at, blocks_until, status,
      customer_name, customer_email, customer_phone, participants, surf_level, notes,
      price_cents, deposit_cents, balance_cents, paid_cents, gift_card_id, confirmed_at, zone_id, travel_cents
    ) values (
      c.offer_id, c.mode, c.deliverables, c.offer_label, p_starts_at, v_end,
      v_end + make_interval(mins => s.buffer_minutes), 'confirmed',
      p_name, lower(p_email), p_phone, p_participants, p_level, p_notes,
      -- the card covers the pack; a travel supplement is paid on the day
      c.price_cents + v_travel, 0, v_travel, c.price_cents, c.id, now(), z.id, v_travel
    ) returning * into b;
  exception when exclusion_violation then
    raise exception 'SLOT_TAKEN' using errcode = 'P0001';
  end;
  update public.gift_cards set status = 'redeemed', redeemed_at = now(), booking_id = b.id where id = c.id;
  return b;
end $$;

-- Weather: move a confirmed session. The right to the session is kept
-- (deposit or gift card) and weather moves are not counted as customer reports.
create or replace function public.reschedule_booking(
  p_booking_id uuid, p_new_starts_at timestamptz, p_reason text
) returns public.bookings
language plpgsql as $$
declare
  b public.bookings;
  s public.booking_settings;
  v_duration interval;
begin
  select * into s from public.booking_settings where id = 1;
  select * into b from public.bookings where id = p_booking_id for update;
  if b.id is null or b.status <> 'confirmed' then
    raise exception 'BOOKING_NOT_RESCHEDULABLE' using errcode = 'P0001';
  end if;
  v_duration := b.ends_at - b.starts_at;
  begin
    update public.bookings set
      starts_at = p_new_starts_at,
      ends_at = p_new_starts_at + v_duration,
      blocks_until = p_new_starts_at + v_duration + make_interval(mins => s.buffer_minutes),
      weather_reschedule_count = weather_reschedule_count + case when p_reason = 'weather' then 1 else 0 end,
      reschedule_count = reschedule_count + case when p_reason = 'weather' then 0 else 1 end
    where id = b.id returning * into b;
  exception when exclusion_violation then
    raise exception 'SLOT_TAKEN' using errcode = 'P0001';
  end;
  return b;
end $$;

-- Weather cancellation without a new date yet: frees the slot and, for a
-- gift card, gives the code back with at least weather_grace_days left.
create or replace function public.cancel_for_weather(p_booking_id uuid) returns public.bookings
language plpgsql as $$
declare
  b public.bookings;
  s public.booking_settings;
begin
  select * into s from public.booking_settings where id = 1;
  select * into b from public.bookings where id = p_booking_id for update;
  if b.id is null or b.status <> 'confirmed' then
    raise exception 'BOOKING_NOT_CANCELLABLE' using errcode = 'P0001';
  end if;
  update public.bookings set status = 'cancelled_weather' where id = b.id returning * into b;
  if b.gift_card_id is not null then
    update public.gift_cards set
      status = 'active', booking_id = null, redeemed_at = null,
      expires_at = greatest(expires_at, now() + make_interval(days => s.weather_grace_days))
    where id = b.gift_card_id;
  end if;
  return b;
end $$;

revoke all on function public.expire_stale_holds() from public, anon, authenticated;
revoke all on function public.zone_period(timestamptz, public.booking_settings) from public, anon, authenticated;
revoke all on function public.check_zone_period(timestamptz, text, public.booking_settings) from public, anon, authenticated;
revoke all on function public.hold_booking(text, text, timestamptz, text, text, text, integer, text, text, text, text) from public, anon, authenticated;
revoke all on function public.attach_checkout_session(uuid, text) from public, anon, authenticated;
revoke all on function public.confirm_booking_payment(text, text, integer) from public, anon, authenticated;
revoke all on function public.release_booking(text) from public, anon, authenticated;
revoke all on function public.activate_gift_card(text, text) from public, anon, authenticated;
revoke all on function public.redeem_gift_card(text, timestamptz, text, text, text, integer, text, text, text) from public, anon, authenticated;
revoke all on function public.reschedule_booking(uuid, timestamptz, text) from public, anon, authenticated;
revoke all on function public.cancel_for_weather(uuid) from public, anon, authenticated;
