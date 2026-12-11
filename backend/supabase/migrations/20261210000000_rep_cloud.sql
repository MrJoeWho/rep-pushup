-- REP. v0.5. Run once in your own Supabase project. No public training data.
begin;
create sequence if not exists public.rep_revision_seq as bigint;
create table if not exists public.rep_snapshots (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null check (revision>0), payload jsonb not null,
 updated_at timestamptz not null default now()
);
create table if not exists public.rep_push_devices (
 user_id uuid not null references auth.users(id) on delete cascade,
 device_id uuid not null, subscription jsonb not null, endpoint text not null unique,
 local_time time not null, tz text not null, last_attempt_day date,
 test_requested_at timestamptz, last_test_at timestamptz, last_status text,
 attempt_id uuid, primary key(user_id,device_id)
);
alter table public.rep_snapshots enable row level security;
alter table public.rep_push_devices enable row level security;
-- No direct client access. Only the narrowly scoped RPCs below can access rows.
revoke all on public.rep_snapshots,public.rep_push_devices from public,anon,authenticated;
revoke all on sequence public.rep_revision_seq from public,anon,authenticated;
create or replace function public.rep_get_snapshot() returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('revision',revision,'payload',payload,'updated_at',updated_at) from public.rep_snapshots where user_id=auth.uid();
$$;
create or replace function public.rep_put_snapshot(p_payload jsonb,p_expected bigint) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); r public.rep_snapshots;
begin
 if uid is null then raise exception 'Login vereist'; end if;
 if p_expected is null or p_expected<0 or p_payload is null or jsonb_typeof(p_payload)<>'object' or jsonb_typeof(p_payload->'workouts') is distinct from 'array' or octet_length(p_payload::text)>1000000 then raise exception 'Ongeldige of te grote back-up'; end if;
 if p_expected=0 then
   insert into public.rep_snapshots(user_id,revision,payload) values(uid,nextval('public.rep_revision_seq'::regclass),p_payload) on conflict(user_id) do nothing returning * into r;
 else
   update public.rep_snapshots set revision=nextval('public.rep_revision_seq'::regclass),payload=p_payload,updated_at=now() where user_id=uid and revision=p_expected returning * into r;
 end if;
 if r.user_id is null then return jsonb_build_object('ok',false); end if;
 return jsonb_build_object('ok',true,'revision',r.revision,'updated_at',r.updated_at);
end; $$;
create or replace function public.rep_set_push(p_device uuid,p_subscription jsonb,p_time time,p_tz text) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); ep text:=p_subscription->>'endpoint';
begin
 if uid is null or p_device is null or p_time is null or p_tz is null then raise exception 'Ongeldige aanvraag'; end if;
 -- Restrict destinations to known Web Push providers; no arbitrary URLs or ports.
 if ep is null or length(ep)>2048 or ep !~ '^https://([a-z0-9-]+\.)*push\.apple\.com/[^[:space:]]+$|^https://fcm\.googleapis\.com/[^[:space:]]+$|^https://updates\.push\.services\.mozilla\.com/[^[:space:]]+$' then raise exception 'Pushprovider niet ondersteund'; end if;
 if (p_subscription#>>'{keys,p256dh}') is null or (p_subscription#>>'{keys,p256dh}') !~ '^[A-Za-z0-9_-]{87}$' or (p_subscription#>>'{keys,auth}') is null or (p_subscription#>>'{keys,auth}') !~ '^[A-Za-z0-9_-]{22}$' then raise exception 'Ongeldige pushsleutels'; end if;
 if not exists(select 1 from pg_catalog.pg_timezone_names where name=p_tz) then raise exception 'Ongeldige tijdzone'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text,0));
 if not exists(select 1 from public.rep_push_devices where user_id=uid and device_id=p_device) and (select count(*) from public.rep_push_devices where user_id=uid)>=10 then raise exception 'Maximaal 10 apparaten per account'; end if;
 -- Endpoint uniqueness prevents the same browser receiving duplicate schedules.
 insert into public.rep_push_devices(user_id,device_id,subscription,endpoint,local_time,tz) values(uid,p_device,jsonb_build_object('endpoint',ep,'keys',p_subscription->'keys'),ep,p_time,p_tz)
 on conflict(user_id,device_id) do update set subscription=excluded.subscription,endpoint=excluded.endpoint,local_time=excluded.local_time,tz=excluded.tz,last_status=null,attempt_id=null;
end; $$;
create or replace function public.rep_push_status(p_device uuid) returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('local_time',local_time,'tz',tz,'last_status',last_status) from public.rep_push_devices where user_id=auth.uid() and device_id=p_device;
$$;
create or replace function public.rep_remove_push(p_device uuid) returns void language sql security definer set search_path='' as $$
 delete from public.rep_push_devices where user_id=auth.uid() and device_id=p_device;
$$;
create or replace function public.rep_test_push(p_device uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.rep_push_devices set test_requested_at=now(),last_test_at=now() where user_id=auth.uid() and device_id=p_device and (last_test_at is null or last_test_at<now()-interval '1 minute');
 if not found then raise exception 'Geen actieve melding of wacht één minuut voor een nieuwe test'; end if;
end; $$;
create or replace function public.rep_clear_cloud() returns void language plpgsql security definer set search_path='' as $$
begin
 delete from public.rep_snapshots where user_id=auth.uid();
 delete from public.rep_push_devices where user_id=auth.uid();
end; $$;
-- Claim once per local calendar day, within a 10-minute delivery window. Test requests expire after 10 minutes.
-- FOR UPDATE SKIP LOCKED avoids duplicate claims by overlapping cron runs.
create or replace function public.rep_claim_push() returns jsonb language sql security definer set search_path='' as $$
 with due as (
 select d.user_id,d.device_id,((now() at time zone d.tz)::date + d.local_time <= (now() at time zone d.tz) and (now() at time zone d.tz) < (now() at time zone d.tz)::date + d.local_time + interval '10 minutes' and d.last_attempt_day is distinct from (now() at time zone d.tz)::date) as daily
 from public.rep_push_devices d
 where (d.test_requested_at>now()-interval '10 minutes') or ((now() at time zone d.tz)::date+d.local_time <= (now() at time zone d.tz) and (now() at time zone d.tz)<(now() at time zone d.tz)::date+d.local_time+interval '10 minutes' and d.last_attempt_day is distinct from (now() at time zone d.tz)::date)
 order by d.test_requested_at nulls last,d.user_id,d.device_id limit 100 for update of d skip locked
 ), claimed as (
 update public.rep_push_devices d set last_attempt_day=case when due.daily then (now() at time zone d.tz)::date else d.last_attempt_day end,test_requested_at=null,attempt_id=gen_random_uuid(),last_status='Verzending gestart'
 from due where d.user_id=due.user_id and d.device_id=due.device_id returning d.user_id,d.device_id,d.subscription,d.attempt_id
 ) select coalesce(jsonb_agg(to_jsonb(claimed)),'[]'::jsonb) from claimed;
$$;
create or replace function public.rep_finish_push(p_user uuid,p_device uuid,p_attempt uuid,p_status text,p_expired boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_expired then delete from public.rep_push_devices where user_id=p_user and device_id=p_device and attempt_id=p_attempt;
 else update public.rep_push_devices set last_status=left(p_status,100) where user_id=p_user and device_id=p_device and attempt_id=p_attempt; end if;
end; $$;
-- PostgreSQL functions default to EXECUTE for PUBLIC; revoke explicitly.
revoke all on function public.rep_get_snapshot(),public.rep_put_snapshot(jsonb,bigint),public.rep_set_push(uuid,jsonb,time,text),public.rep_push_status(uuid),public.rep_remove_push(uuid),public.rep_test_push(uuid),public.rep_clear_cloud(),public.rep_claim_push(),public.rep_finish_push(uuid,uuid,uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.rep_get_snapshot(),public.rep_put_snapshot(jsonb,bigint),public.rep_set_push(uuid,jsonb,time,text),public.rep_push_status(uuid),public.rep_remove_push(uuid),public.rep_test_push(uuid),public.rep_clear_cloud() to authenticated;
grant execute on function public.rep_claim_push(),public.rep_finish_push(uuid,uuid,uuid,text,boolean) to service_role;
commit;
