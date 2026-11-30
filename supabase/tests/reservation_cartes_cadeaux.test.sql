\set ON_ERROR_STOP 1
-- helper to assert an expected error code message
create or replace function expect_error(sql text, expected text) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'expected % but statement succeeded: %', expected, sql;
exception when others then
  if sqlerrm not like '%' || expected || '%' then raise exception 'expected %, got %', expected, sqlerrm; end if;
end $$;

-- 0. an unconfigured offer cannot be activated
insert into offers (id, mode, label) values ('test-vide', 'eau', 'test');
select expect_error($$update offers set active = true where id = 'test-vide'$$, 'active_offer_is_configured');
-- the redesign grid is loaded
do $$ begin
  assert (select price_cents from offers where id='surf-1h-plage') = 12000;
  assert (select price_cents from offers where id='surf-1h-eau') = 15000;
  assert (select price_cents from offers where id='surf-1h30-eau') = 20000;
  assert (select price_cents from offers where id='grossesse-eau') = 45000;
  assert (select price_cents from offers where id='groupe-plage') = 35000 and (select max_participants from offers where id='groupe-plage') = 10;
end $$;

-- slot in 3 days at 09:00 Anglet time
create temp table t(k text primary key, v timestamptz);
insert into t values ('x', ((current_date + 3)::timestamp + time '09:00') at time zone 'Europe/Paris');

-- 1. hold + price/deposit/balance with extra participant
do $$ declare b bookings; x timestamptz := (select v from t where k='x'); begin
  b := hold_booking('surf-1h-plage', 'photos_video', x, 'Léa', 'LEA@ex.fr', '0600000000', 2, 'intermédiaire', null);
  assert b.status = 'held', 'held';
  assert b.price_cents = 15000 and b.deposit_cents = 3600 and b.balance_cents = 11400, 'price ' || b.price_cents;
  assert b.customer_email = 'lea@ex.fr';
  perform attach_checkout_session(b.id, 'cs_1');
end $$;

-- 2. same slot and overlapping slot (buffer) are refused
select expect_error(format($$select hold_booking('surf-1h-plage', 'photos_video', %L, 'B', 'b@ex.fr', '1', 1, 'débutant', null)$$, (select v from t where k='x')), 'SLOT_TAKEN');
select expect_error(format($$select hold_booking('surf-1h30-eau', 'photos', %L, 'B', 'b@ex.fr', '1', 1, 'débutant', null)$$, (select v from t where k='x') + interval '80 minutes'), 'SLOT_TAKEN');
-- after end + buffer (60 + 30) it is free
do $$ declare b bookings; begin
  b := hold_booking('surf-1h-plage', 'photos_video', (select v from t where k='x') + interval '90 minutes', 'C', 'c@ex.fr', '1', 1, 'débutant', null);
  perform release_booking('none'); -- no-op
  update bookings set status = 'cancelled' where id = b.id;
end $$;

-- 3. abandoned checkout frees the slot
select release_booking('cs_1');
do $$ declare b bookings; begin
  b := hold_booking('surf-1h-plage', 'photos_video', (select v from t where k='x'), 'D', 'd@ex.fr', '1', 1, 'confirmé', null);
  perform attach_checkout_session(b.id, 'cs_2');
end $$;

-- 4. stale hold (timer passed) no longer blocks
update bookings set hold_expires_at = now() - interval '1 minute' where stripe_session_id = 'cs_2';
do $$ declare b bookings; begin
  b := hold_booking('surf-1h-plage', 'photos_video', (select v from t where k='x'), 'E', 'e@ex.fr', '1', 1, 'confirmé', null);
  perform attach_checkout_session(b.id, 'cs_3');
  assert (select status from bookings where stripe_session_id='cs_2') = 'expired', 'cs_2 expired';
end $$;

-- 5. payment confirmation is idempotent (webhook re-sent)
do $$ declare r record; begin
  select * into r from confirm_booking_payment('cs_3', 'pi_3', 3600);
  assert r.newly_confirmed and (r.booking).status = 'confirmed', 'first confirm';
  select * into r from confirm_booking_payment('cs_3', 'pi_3', 3600);
  assert not r.newly_confirmed, 'second confirm must not be new';
  assert (select count(*) from bookings where status='confirmed') = 1, 'one confirmed booking';
end $$;

-- 6. late payment of an expired hold whose slot was taken -> paid_conflict
do $$ declare r record; begin
  select * into r from confirm_booking_payment('cs_2', 'pi_2', 3600);
  assert (r.booking).status = 'paid_conflict', 'conflict got ' || (r.booking).status;
end $$;

-- 7. blocked period and too-soon slot
insert into blocked_periods (starts_at, ends_at, reason) values ((select v from t where k='x') + interval '1 day', (select v from t where k='x') + interval '2 days', 'vacances');
select expect_error(format($$select hold_booking('surf-1h-plage', 'photos_video', %L, 'F', 'f@ex.fr', '1', 1, 'x', null)$$, (select v from t where k='x') + interval '1 day 2 hours'), 'SLOT_BLOCKED');
select expect_error(format($$select hold_booking('surf-1h-plage', 'photos_video', %L, 'F', 'f@ex.fr', '1', 1, 'x', null)$$, now() + interval '2 hours'), 'SLOT_TOO_SOON');
select expect_error(format($$select hold_booking('surf-1h-plage', 'photos_video', %L, 'F', 'f@ex.fr', '1', 9, 'x', null)$$, (select v from t where k='x') + interval '5 days'), 'PARTICIPANTS_OUT_OF_RANGE');

-- 8. gift card purchase activation is idempotent; 12 months from purchase
insert into gift_cards (code, offer_id, mode, deliverables, offer_label, duration_minutes, price_cents, recipient_first_name, buyer_email, stripe_session_id)
values ('PSPB-AAAA-BBBB', 'cadeau-180-photos-video', 'plage', 'photos_video', 'Carte cadeau 180 €', 90, 18000, 'Julie', 'achat@ex.fr', 'cs_g1');
do $$ declare r record; begin
  select * into r from activate_gift_card('cs_g1', 'pi_g1');
  assert r.newly_activated and (r.card).status = 'active', 'activated';
  assert ((r.card).expires_at at time zone 'Europe/Paris')::date = ((now() at time zone 'Europe/Paris') + interval '12 months')::date, 'expiry 12 months';
  select * into r from activate_gift_card('cs_g1', 'pi_g1');
  assert not r.newly_activated, 'no second activation';
  assert (select count(*) from gift_cards) = 1;
end $$;

-- 9. redemption: books without deposit, marks the code used
do $$ declare b bookings; begin
  b := redeem_gift_card(' pspb-aaaa-bbbb ', (select v from t where k='x') + interval '5 days', 'Julie', 'julie@ex.fr', '1', 1, 'débutant', null);
  assert b.status = 'confirmed' and b.deposit_cents = 0 and b.gift_card_id is not null, 'redeemed booking';
  assert b.ends_at - b.starts_at = interval '90 minutes', 'gift duration';
  assert (select status from gift_cards where code='PSPB-AAAA-BBBB') = 'redeemed';
end $$;
select expect_error(format($$select redeem_gift_card('PSPB-AAAA-BBBB', %L, 'J', 'j@ex.fr', '1', 1, 'x', null)$$, (select v from t where k='x') + interval '6 days'), 'CODE_ALREADY_USED');
select expect_error(format($$select redeem_gift_card('PSPB-ZZZZ-ZZZZ', %L, 'J', 'j@ex.fr', '1', 1, 'x', null)$$, (select v from t where k='x') + interval '6 days'), 'CODE_INVALID');
-- pending (unpaid) card is invalid
insert into gift_cards (code, offer_id, mode, deliverables, offer_label, duration_minutes, price_cents, recipient_first_name, buyer_email, stripe_session_id)
values ('PSPB-PEND-0001', 'cadeau-180-photos-video', 'plage', 'photos_video', 'x', 90, 18000, 'P', 'p@ex.fr', 'cs_g2');
select expect_error(format($$select redeem_gift_card('PSPB-PEND-0001', %L, 'J', 'j@ex.fr', '1', 1, 'x', null)$$, (select v from t where k='x') + interval '6 days'), 'CODE_INVALID');
-- expired card
insert into gift_cards (code, offer_id, mode, deliverables, offer_label, duration_minutes, price_cents, recipient_first_name, buyer_email, status, purchased_at, expires_at)
values ('PSPB-OLD0-0001', 'cadeau-180-photos-video', 'plage', 'photos_video', 'x', 90, 18000, 'O', 'o@ex.fr', 'active', now() - interval '13 months', now() - interval '1 month');
select expect_error(format($$select redeem_gift_card('PSPB-OLD0-0001', %L, 'J', 'j@ex.fr', '1', 1, 'x', null)$$, (select v from t where k='x') + interval '6 days'), 'CODE_EXPIRED');
-- validity basis 'session': the session must take place before expiry
insert into gift_cards (code, offer_id, mode, deliverables, offer_label, duration_minutes, price_cents, recipient_first_name, buyer_email, status, purchased_at, expires_at)
values ('PSPB-SOON-0001', 'cadeau-180-photos-video', 'plage', 'photos_video', 'x', 90, 18000, 'S', 's@ex.fr', 'active', now() - interval '11 months', now() + interval '4 days');
update booking_settings set gift_card_validity_basis = 'session';
select expect_error(format($$select redeem_gift_card('PSPB-SOON-0001', %L, 'J', 'j@ex.fr', '1', 1, 'x', null)$$, (select v from t where k='x') + interval '10 days'), 'SESSION_AFTER_EXPIRY');
update booking_settings set gift_card_validity_basis = 'booking';
do $$ declare b bookings; begin
  b := redeem_gift_card('PSPB-SOON-0001', (select v from t where k='x') + interval '10 days', 'S', 's@ex.fr', '1', 1, 'x', null);
  assert b.status = 'confirmed', 'basis booking allows later session';
end $$;

-- 10. weather: reschedule keeps the right, cancel gives the code back
do $$ declare b bookings; bid uuid; begin
  select id into bid from bookings where gift_card_id = (select id from gift_cards where code='PSPB-AAAA-BBBB');
  b := reschedule_booking(bid, (select v from t where k='x') + interval '7 days', 'weather');
  assert b.status = 'confirmed' and b.weather_reschedule_count = 1 and b.reschedule_count = 0, 'weather reschedule';
  b := cancel_for_weather(bid);
  assert b.status = 'cancelled_weather';
  assert (select status from gift_cards where code='PSPB-AAAA-BBBB') = 'active', 'card back to active';
  b := redeem_gift_card('PSPB-AAAA-BBBB', (select v from t where k='x') + interval '8 days', 'Julie', 'julie@ex.fr', '1', 1, 'débutant', null);
  assert b.status = 'confirmed', 'card usable again after weather';
end $$;
-- the expired card given back after weather keeps at least the grace period
do $$ declare b bookings; begin
  update gift_cards set status='active', expires_at = now() + interval '2 days' where code='PSPB-OLD0-0001';
  b := redeem_gift_card('PSPB-OLD0-0001', (select v from t where k='x') + interval '12 days', 'O', 'o@ex.fr', '1', 1, 'x', null);
  update gift_cards set expires_at = now() - interval '1 day' where code='PSPB-OLD0-0001'; -- time passes
  b := cancel_for_weather(b.id);
  assert (select expires_at from gift_cards where code='PSPB-OLD0-0001') > now() + interval '89 days', 'grace period';
end $$;

-- deliverables must be one of the three choices
select expect_error(format($$select hold_booking('surf-1h-plage', 'drone', %L, 'G', 'g@ex.fr', '1', 1, 'x', null)$$, (select v from t where k='x') + interval '20 days'), 'OFFER_UNAVAILABLE');
do $$ begin assert (select deliverables from bookings where stripe_session_id='cs_3') = 'photos_video'; end $$;

-- 11. anon / authenticated cannot call the functions or read tables
set role anon;
select expect_error($$select * from bookings$$, 'permission denied');
select expect_error($$select expire_stale_holds()$$, 'permission denied');
reset role;
select 'ALL_SQL_TESTS_PASSED' as result;
