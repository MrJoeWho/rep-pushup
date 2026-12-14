begin;
create table if not exists public.rep_profiles(user_id uuid primary key references auth.users on delete cascade, handle text unique not null check(handle ~ '^[a-z0-9_]{3,24}$'), name text not null check(length(name)<=40), avatar text check(avatar is null or (octet_length(avatar)<=60000 and avatar ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$')), share_stats boolean not null default false);
create table if not exists public.rep_friends(sender uuid references public.rep_profiles(user_id) on delete cascade, recipient uuid references public.rep_profiles(user_id) on delete cascade, accepted boolean not null default false, primary key(sender,recipient), check(sender<>recipient));
create unique index if not exists rep_friends_pair on public.rep_friends((least(sender,recipient)),(greatest(sender,recipient)));
create table if not exists public.rep_challenges(id uuid primary key default gen_random_uuid(), owner uuid not null references public.rep_profiles(user_id) on delete cascade, title text not null check(length(title) between 1 and 60), kind text not null check(kind in ('race','team','most','daily','streak')), target integer not null check(target between 1 and 1000000), starts date not null, ends date not null, manual boolean not null default false, check(ends>=starts and ends-starts<=365));
create table if not exists public.rep_members(challenge uuid references public.rep_challenges on delete cascade, member uuid references public.rep_profiles(user_id) on delete cascade, accepted boolean not null default false, primary key(challenge,member));
create table if not exists public.rep_respect(giver uuid references public.rep_profiles(user_id) on delete cascade, recipient uuid references public.rep_profiles(user_id) on delete cascade, activity_day date not null, primary key(giver,recipient,activity_day),check(giver<>recipient));
alter table public.rep_respect enable row level security;
revoke all on public.rep_respect from public,anon,authenticated;
alter table public.rep_profiles enable row level security; alter table public.rep_friends enable row level security; alter table public.rep_challenges enable row level security; alter table public.rep_members enable row level security;
revoke all on public.rep_profiles,public.rep_friends,public.rep_challenges,public.rep_members from public,anon,authenticated;
-- Aggregates only; no raw workout history leaves the private snapshot RPC.
create or replace function public.rep_social_total(p_user uuid,p_start date,p_end date,p_manual boolean) returns bigint language sql stable security definer set search_path='' as $$
select coalesce(sum(case when w->>'reps' ~ '^[0-9]{1,6}$' then least((w->>'reps')::integer,100000) else 0 end),0)::bigint from public.rep_snapshots s cross join lateral jsonb_array_elements(s.payload->'workouts') w where s.user_id=p_user and w->>'day' between p_start::text and p_end::text and (w->>'mode' in ('camera','touch') or (p_manual and w->>'mode'='handmatig')) and (p_manual or not coalesce(w->>'edited'='true',false));
$$;
revoke all on function public.rep_social_total(uuid,date,date,boolean) from public,anon,authenticated;
-- Current streak (yesterday grace) and best set, derived from shared snapshots.
create or replace function public.rep_social_metric(p_user uuid,p_period text,p_day date) returns bigint language sql stable security definer set search_path='' as $$
with recursive workouts as (select w from public.rep_snapshots s cross join lateral jsonb_array_elements(s.payload->'workouts') w where s.user_id=p_user and w->>'mode' in ('camera','touch','handmatig') and w->>'reps' ~ '^[0-9]{1,6}$' and w->>'reps'<>'0'),
 days as (select distinct w->>'day' as day from workouts),
 streak(day,n) as (select case when exists(select 1 from days where day=p_day::text) then p_day else p_day-1 end,0 union all select streak.day-1,streak.n+1 from streak join days on days.day=streak.day::text),
 sets as (select v from workouts cross join lateral jsonb_array_elements(case when jsonb_typeof(w->'sets')='array' then w->'sets' else '[]'::jsonb end) v where not coalesce(w->>'edited'='true',false) and w->>'mode' in ('camera','touch'))
select case p_period when 'streak' then (select max(n) from streak)::bigint when 'best' then (select coalesce(max(case when v::text ~ '^[0-9]{1,6}$' then least(v::text::integer,100000) else 0 end),0) from sets)::bigint else 0 end;
$$;
revoke all on function public.rep_social_metric(uuid,text,date) from public,anon,authenticated;
create or replace function public.rep_challenge_score(p_user uuid,p_kind text,p_start date,p_end date,p_manual boolean,p_target integer) returns bigint language sql stable security definer set search_path='' as $$
 with days as (select p_start+g.n as day from generate_series(0,least(365,p_end-p_start)) g(n)),
 totals as (select w->>'day' as day,sum(case when w->>'reps' ~ '^[0-9]{1,6}$' then least((w->>'reps')::integer,100000) else 0 end) as n from public.rep_snapshots s cross join lateral jsonb_array_elements(s.payload->'workouts') w where s.user_id=p_user and w->>'day' between p_start::text and p_end::text and (w->>'mode' in ('camera','touch') or (p_manual and w->>'mode'='handmatig')) and (p_manual or not coalesce(w->>'edited'='true',false)) group by w->>'day'),
 qualifying as (select days.day from days join totals on totals.day=days.day::text where totals.n>=case when p_kind='daily' then p_target else 1 end),
 runs as (select day-(row_number() over(order by day))::integer as grp from qualifying)
 select case p_kind when 'daily' then (select count(*) from qualifying) when 'streak' then (select coalesce(max(n),0) from (select count(*) n from runs group by grp) x) else public.rep_social_total(p_user,p_start,p_end,p_manual) end;
$$;
revoke all on function public.rep_challenge_score(uuid,text,date,date,boolean,integer) from public,anon,authenticated;
-- Race completion is derived from recorded workout timestamps, not verified exercise.
create or replace function public.rep_race_reached(p_user uuid,p_start date,p_end date,p_manual boolean,p_target integer) returns text language sql stable security definer set search_path='' as $$
 with eligible as (select w->>'day' as day,coalesce(nullif(w->>'at',''),w->>'day') as stamp,case when w->>'reps' ~ '^[0-9]{1,6}$' then least((w->>'reps')::integer,100000) else 0 end reps from public.rep_snapshots s cross join lateral jsonb_array_elements(s.payload->'workouts') w where s.user_id=p_user and w->>'day' between p_start::text and p_end::text and (w->>'mode' in ('camera','touch') or (p_manual and w->>'mode'='handmatig')) and (p_manual or not coalesce(w->>'edited'='true',false))),
 running as (select day,stamp,sum(reps) over(order by day,stamp) n from eligible)
 select min(day||'|'||stamp) from running where n>=p_target;
$$;
revoke all on function public.rep_race_reached(uuid,date,date,boolean,integer) from public,anon,authenticated;
-- Milestone feed events are calculated from shared, synchronized history.
create or replace function public.rep_social_events(p_user uuid,p_day date) returns jsonb language sql stable security definer set search_path='' as $$
 with totals as (select public.rep_social_total(p_user,date '1900-01-01',p_day-1,true) as total_before, public.rep_social_total(p_user,date '1900-01-01',p_day,true) as total_after),
 milestones(n,label) as (values (1,'First Rep'),(100,'Century'),(500,'The 500 Club'),(1000,'Four Digits'),(5000,'Iron Will'),(10000,'Ten Thousand')),
 valid as (select w->>'day' as day,case when w->>'reps' ~ '^[0-9]{1,6}$' then least((w->>'reps')::integer,100000) else 0 end as reps from public.rep_snapshots s cross join lateral jsonb_array_elements(s.payload->'workouts') w where s.user_id=p_user and w->>'mode' in ('camera','touch') and not coalesce(w->>'edited'='true',false)),
 records as (select coalesce(max(reps) filter(where day<p_day::text),0) as previous,coalesce(max(reps) filter(where day=p_day::text),0) as today from valid),
 streak as (select public.rep_social_metric(p_user,'streak',p_day) as n),
 events as (select label from milestones cross join totals where totals.total_before<n and totals.total_after>=n union all select 'Nieuw workoutrecord' from records where previous>0 and today>previous union all select n::text||' dagen streak' from streak where n in(7,14,30,50,100))
 select coalesce(jsonb_agg(label),'[]'::jsonb) from events;
$$;
revoke all on function public.rep_social_events(uuid,date) from public,anon,authenticated;
create or replace function public.rep_social(p_action text,p jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); v uuid; c uuid; h text; d date:=(now() at time zone 'Europe/Amsterdam')::date; a date; b date; result jsonb;
begin
if u is null then raise exception 'Login vereist'; end if;
if p_action='profile' then
 h:=lower(trim(p->>'handle')); insert into public.rep_profiles(user_id,handle,name,avatar,share_stats) values(u,h,coalesce(nullif(trim(p->>'name'),''),h),p->>'avatar',coalesce((p->>'share')::boolean,false)) on conflict(user_id) do update set handle=excluded.handle,name=excluded.name,avatar=excluded.avatar,share_stats=excluded.share_stats;
 return '{}'::jsonb;
end if;
if p_action='view' and not exists(select 1 from public.rep_profiles where user_id=u) then return jsonb_build_object('profile',null); end if;
if not exists(select 1 from public.rep_profiles where user_id=u) then raise exception 'Maak eerst een profiel'; end if;
if p_action='request' then
 select user_id into v from public.rep_profiles where handle=lower(trim(p->>'handle')); if v is null or v=u then raise exception 'Gebruikersnaam niet beschikbaar'; end if;
 insert into public.rep_friends(sender,recipient) values(u,v) on conflict do nothing;
elsif p_action in ('accept','remove') then
 v:=(p->>'id')::uuid; if p_action='accept' then update public.rep_friends set accepted=true where sender=v and recipient=u; else delete from public.rep_friends where (sender=u and recipient=v) or (sender=v and recipient=u); end if;
elsif p_action='create' then
 if jsonb_typeof(p->'friends') is distinct from 'array' then raise exception 'Kies 1 tot 9 vrienden'; end if;
 if jsonb_array_length(p->'friends') not between 1 and 9 then raise exception 'Kies 1 tot 9 vrienden'; end if;
 if not exists(select 1 from public.rep_profiles where user_id=u and share_stats) then raise exception 'Schakel statistieken delen in'; end if;
 insert into public.rep_challenges(owner,title,kind,target,starts,ends,manual) values(u,p->>'title',p->>'kind',(p->>'target')::integer,d,d+(p->>'days')::integer-1,coalesce((p->>'manual')::boolean,false)) returning id into c;
 insert into public.rep_members values(c,u,true);
 for v in select value::uuid from jsonb_array_elements_text(p->'friends') loop
 if not exists(select 1 from public.rep_friends where accepted and ((sender=u and recipient=v) or (sender=v and recipient=u))) then raise exception 'Alleen vrienden uitnodigen'; end if;
 insert into public.rep_members values(c,v,false) on conflict do nothing;
 end loop;
elsif p_action in ('join','leave') then
 c:=(p->>'id')::uuid; if p_action='join' then if not exists(select 1 from public.rep_profiles where user_id=u and share_stats) then raise exception 'Schakel statistieken delen in'; end if; update public.rep_members set accepted=true where challenge=c and member=u and exists(select 1 from public.rep_challenges q join public.rep_friends f on f.accepted and ((f.sender=u and f.recipient=q.owner) or (f.recipient=u and f.sender=q.owner)) where q.id=c and q.ends>=d); else delete from public.rep_members where challenge=c and member=u; end if;
elsif p_action='respect' then
 v:=(p->>'id')::uuid; a:=(p->>'day')::date;
 if a not between d-6 and d or not exists(select 1 from public.rep_friends f join public.rep_profiles r on r.user_id=v and r.share_stats where f.accepted and ((f.sender=u and f.recipient=v) or (f.sender=v and f.recipient=u))) or public.rep_social_total(v,a,a,true)<=0 then raise exception 'Activiteit niet beschikbaar'; end if;
 if coalesce((p->>'on')::boolean,false) then insert into public.rep_respect values(u,v,a) on conflict do nothing; else delete from public.rep_respect where giver=u and recipient=v and activity_day=a; end if;
elsif p_action='delete_profile' then delete from public.rep_profiles where user_id=u; return '{}'::jsonb;
elsif p_action<>'view' then raise exception 'Onbekende actie'; end if;
if p_action<>'view' then return '{}'::jsonb; end if;
a:=case p->>'period' when 'today' then d when 'month' then date_trunc('month',d)::date when 'all' then date '1900-01-01' else date_trunc('week',d)::date end; b:=d;
return jsonb_build_object('profile',(select jsonb_build_object('handle',handle,'name',name,'share',share_stats,'avatar',avatar) from public.rep_profiles where user_id=u),
'friends',coalesce((select jsonb_agg(jsonb_build_object('id',r.user_id,'handle',r.handle,'name',r.name,'accepted',f.accepted,'incoming',f.recipient=u,'avatar',case when f.accepted then r.avatar else null end,'stats',case when f.accepted and r.share_stats then jsonb_build_object('total',public.rep_social_total(r.user_id,date '1900-01-01',d,true),'streak',public.rep_social_metric(r.user_id,'streak',d),'best',public.rep_social_metric(r.user_id,'best',d)) else null end,'total',case when f.accepted and r.share_stats then case when p->>'period' in ('streak','best') then public.rep_social_metric(r.user_id,p->>'period',d) else public.rep_social_total(r.user_id,a,b,true) end else null end)) from public.rep_friends f join public.rep_profiles r on r.user_id=case when f.sender=u then f.recipient else f.sender end where u in(f.sender,f.recipient)),'[]'::jsonb),
'today',d,'receivedRespect',(select count(*) from public.rep_respect k where k.recipient=u and k.activity_day between d-6 and d and exists(select 1 from public.rep_friends f where f.accepted and ((f.sender=u and f.recipient=k.giver) or (f.recipient=u and f.sender=k.giver)))),
'ownTotal',case when p->>'period' in ('streak','best') then public.rep_social_metric(u,p->>'period',d) else public.rep_social_total(u,a,b,true) end,
'feed',coalesce((select jsonb_agg(jsonb_build_object('id',t.uid,'name',t.name,'day',t.activity_day,'total',t.total,'events',public.rep_social_events(t.uid,t.activity_day),'respected',exists(select 1 from public.rep_respect k where k.giver=u and k.recipient=t.uid and k.activity_day=t.activity_day)) order by t.activity_day desc,t.name) from (select r.user_id uid,r.name,d-g.n activity_day,public.rep_social_total(r.user_id,d-g.n,d-g.n,true) total from public.rep_friends f join public.rep_profiles r on r.user_id=case when f.sender=u then f.recipient else f.sender end cross join generate_series(0,6) g(n) where u in(f.sender,f.recipient) and f.accepted and r.share_stats) t where t.total>0),'[]'::jsonb),
'challenges',coalesce((select jsonb_agg(jsonb_build_object('id',q.id,'title',q.title,'kind',q.kind,'target',q.target,'starts',q.starts,'ends',q.ends,'accepted',m.accepted,'manual',q.manual,'members',coalesce((select jsonb_agg(jsonb_build_object('name',r.name,'total',case when r.share_stats and m.accepted then public.rep_challenge_score(r.user_id,q.kind,q.starts,least(q.ends,d),q.manual,q.target) else null end,'reached',case when r.share_stats and m.accepted and q.kind='race' then public.rep_race_reached(r.user_id,q.starts,least(q.ends,d),q.manual,q.target) else null end)) from public.rep_members n join public.rep_profiles r on r.user_id=n.member where n.challenge=q.id and n.accepted and (m.accepted or n.member=q.owner)),'[]'::jsonb))) from public.rep_members m join public.rep_challenges q on q.id=m.challenge where m.member=u),'[]'::jsonb));
end; $$;
revoke all on function public.rep_social(text,jsonb) from public,anon,authenticated;
grant execute on function public.rep_social(text,jsonb) to authenticated;
commit;
