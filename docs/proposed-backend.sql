-- DESIGN ARTIFACT ONLY. Not provisioned, not integration-tested, not a launch migration.
-- Assumes Supabase auth.users and authenticated role.
-- All direct client writes are denied. Trusted, authenticated, rate-limited RPC/Edge
-- endpoints must implement transactions described in SOCIAL.md before enabling writes.
-- Do not run this file on an existing project without a migration review.
begin;
create schema if not exists glint_private;
revoke all on schema glint_private from public, anon, authenticated;

create table public.glint_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40)
);
create table public.glint_friendships (
  a uuid references public.glint_profiles(id) on delete cascade,
  b uuid references public.glint_profiles(id) on delete cascade,
  accepted_at timestamptz not null default now(),
  primary key (a,b), check (a < b)
);
create table public.glint_friend_requests (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null references public.glint_profiles(id) on delete cascade,
  recipient uuid not null references public.glint_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now()+interval '7 days'),
  check (sender <> recipient), unique(sender,recipient)
);
create table public.glint_blocks (
  blocker uuid references public.glint_profiles(id) on delete cascade,
  blocked uuid references public.glint_profiles(id) on delete cascade,
  primary key(blocker,blocked), check(blocker <> blocked)
);
create table public.glint_circles (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.glint_profiles(id) on delete cascade,
  name text not null check(char_length(name) between 1 and 60)
);
create table public.glint_circle_members (
  circle_id uuid references public.glint_circles(id) on delete cascade,
  user_id uuid references public.glint_profiles(id) on delete cascade,
  primary key(circle_id,user_id)
);
create table public.glint_snapshots (
  owner uuid primary key references public.glint_profiles(id) on delete cascade,
  status text check(status in ('Studying','Working','Reading','Focusing','Resting','Winding down','Finished for today')),
  atmosphere text check(atmosphere in ('neutral','sage','amber','blue','lavender','peach')),
  intention text check(char_length(intention)<=240),
  puzzle_policy text not null default 'chicago-0330-v1' check(puzzle_policy='chicago-0330-v1'),
  puzzle_date date, puzzle_complete boolean, puzzle_ms bigint check(puzzle_ms between 0 and 31536000000),
  -- Assigned exclusively by server, not trusted client clocks.
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null default (now()+interval '24 hours'),
  revision bigint not null default 1,
  check(expires_at>updated_at and expires_at<=updated_at+interval '24 hours'),
  check((puzzle_date is null and puzzle_complete is null and puzzle_ms is null)
     or (puzzle_date is not null and puzzle_complete is not null and puzzle_ms is not null))
);
-- Raw codes are returned once by a trusted endpoint; only digests are stored.
create table glint_private.invites (
  id uuid primary key default gen_random_uuid(),
  issuer uuid not null references public.glint_profiles(id) on delete cascade,
  circle_id uuid references public.glint_circles(id) on delete cascade,
  token_digest bytea not null unique,
  kind text not null check(kind in ('friend','circle','transfer')),
  expires_at timestamptz not null,
  used_at timestamptz, revoked_at timestamptz,
  check(kind<>'circle' or circle_id is not null)
);
-- Private personal circles for sorting a friend list, if ever needed, must be a
-- separate local model. They must not reuse shared glint_circle_members.

-- Helpers execute as their owner to avoid recursive RLS on relation tables.
-- Owner must be a locked-down migration role. Never allow authenticated users to
-- create or replace functions in this schema. Explicit search_path prevents shadowing.
create function glint_private.is_blocked(x uuid,y uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.glint_blocks where
    (blocker=x and blocked=y) or (blocker=y and blocked=x));
$$;
create function glint_private.are_friends(x uuid,y uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select x<>y and not glint_private.is_blocked(x,y) and exists(
    select 1 from public.glint_friendships where a=least(x,y) and b=greatest(x,y));
$$;
create function glint_private.in_circle(c uuid,u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.glint_circle_members where circle_id=c and user_id=u);
$$;
create function glint_private.can_see_name(x uuid,y uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select x=y or (not glint_private.is_blocked(x,y) and
    (glint_private.are_friends(x,y) or exists(
      select 1 from public.glint_circle_members a
      join public.glint_circle_members b using(circle_id)
      where a.user_id=x and b.user_id=y)));
$$;
revoke all on all functions in schema glint_private from public, anon, authenticated;
-- Helpers cannot be invoked via the public API; usage is for RLS evaluation.
grant usage on schema glint_private to authenticated;
grant execute on function glint_private.is_blocked(uuid,uuid),glint_private.are_friends(uuid,uuid),
 glint_private.in_circle(uuid,uuid),glint_private.can_see_name(uuid,uuid) to authenticated;

alter table public.glint_profiles enable row level security;
alter table public.glint_friendships enable row level security;
alter table public.glint_friend_requests enable row level security;
alter table public.glint_blocks enable row level security;
alter table public.glint_circles enable row level security;
alter table public.glint_circle_members enable row level security;
alter table public.glint_snapshots enable row level security;
alter table glint_private.invites enable row level security;

create policy profiles_read on public.glint_profiles for select to authenticated
 using(glint_private.can_see_name((select auth.uid()),id));
create policy friendships_read on public.glint_friendships for select to authenticated
 using(((select auth.uid())=a or (select auth.uid())=b) and not glint_private.is_blocked(a,b));
create policy requests_read on public.glint_friend_requests for select to authenticated
 using(((select auth.uid())=sender or (select auth.uid())=recipient)
   and not glint_private.is_blocked(sender,recipient) and expires_at>now());
create policy blocks_read on public.glint_blocks for select to authenticated
 using(blocker=(select auth.uid()));
create policy circles_read on public.glint_circles for select to authenticated
 using(glint_private.in_circle(id,(select auth.uid())));
create policy members_read on public.glint_circle_members for select to authenticated
 using(glint_private.in_circle(circle_id,(select auth.uid()))
   and (user_id=(select auth.uid()) or not glint_private.is_blocked(user_id,(select auth.uid()))));
create policy snapshots_read on public.glint_snapshots for select to authenticated
 using(owner=(select auth.uid()) or
   (expires_at>now() and glint_private.are_friends(owner,(select auth.uid()))));
revoke all on public.glint_profiles,public.glint_friendships,public.glint_friend_requests,
 public.glint_blocks,public.glint_circles,public.glint_circle_members,public.glint_snapshots from anon,authenticated;
grant select on public.glint_profiles,public.glint_friendships,public.glint_friend_requests,
 public.glint_blocks,public.glint_circles,public.glint_circle_members,public.glint_snapshots to authenticated;
-- Deliberately no INSERT/UPDATE/DELETE policies or grants.
-- Keep glint_private out of exposed API schemas.
create index glint_members_user on public.glint_circle_members(user_id,circle_id);
create index glint_requests_recipient on public.glint_friend_requests(recipient,expires_at);
create index glint_snapshots_expiry on public.glint_snapshots(expires_at);
-- RC2 recreational challenge proposal. All direct writes remain denied.
create table public.glint_challenges (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.glint_circles(id) on delete cascade,
  owner uuid not null references public.glint_profiles(id) on delete cascade,
  name text not null check(char_length(name) between 1 and 60),
  result_type text not null check(result_type in ('attempts','score','time','completion')),
  preference text not null check(preference in ('lower','higher','none')),
  check(result_type<>'completion' or preference='none')
);
create table public.glint_challenge_participants (
  challenge_id uuid references public.glint_challenges(id) on delete cascade,
  user_id uuid references public.glint_profiles(id) on delete cascade,
  primary key(challenge_id,user_id)
);
create table public.glint_challenge_results (
  challenge_id uuid, user_id uuid,
  shared_date date not null,
  policy text not null default 'chicago-0330-v1' check(policy='chicago-0330-v1'),
  complete boolean not null,
  value numeric check(value between 0 and 1000000000),
  elapsed_ms bigint check(elapsed_ms between 0 and 31536000000),
  updated_at timestamptz not null default now(),
  revision bigint not null default 1,
  primary key(challenge_id,user_id,shared_date),
  foreign key(challenge_id,user_id)
    references public.glint_challenge_participants(challenge_id,user_id) on delete cascade
);
create function glint_private.participates(c uuid,u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(
    select 1 from public.glint_challenge_participants p
    join public.glint_challenges ch on ch.id=p.challenge_id
    join public.glint_circle_members m on m.circle_id=ch.circle_id and m.user_id=u
    where p.challenge_id=c and p.user_id=u and not glint_private.is_blocked(ch.owner,u)
  );
$$;
revoke all on function glint_private.participates(uuid,uuid) from public,anon,authenticated;
grant execute on function glint_private.participates(uuid,uuid) to authenticated;
alter table public.glint_challenges enable row level security;
alter table public.glint_challenge_participants enable row level security;
alter table public.glint_challenge_results enable row level security;
create policy challenge_config_read on public.glint_challenges for select to authenticated
 using(glint_private.in_circle(circle_id,(select auth.uid())) and not glint_private.is_blocked(owner,(select auth.uid())));
create policy challenge_participants_read on public.glint_challenge_participants for select to authenticated
 using(glint_private.participates(challenge_id,(select auth.uid())) and not glint_private.is_blocked(user_id,(select auth.uid())));
create policy challenge_results_read on public.glint_challenge_results for select to authenticated
 using(glint_private.participates(challenge_id,(select auth.uid()))
   and glint_private.participates(challenge_id,user_id)
   and not glint_private.is_blocked(user_id,(select auth.uid())));
revoke all on public.glint_challenges,public.glint_challenge_participants,public.glint_challenge_results from anon,authenticated;
grant select on public.glint_challenges,public.glint_challenge_participants,public.glint_challenge_results to authenticated;
-- Trusted endpoints must additionally validate result_type-specific numeric values,
-- current membership, one-use invitations, revisions and the server's shared date.
-- Chicago policy: (timezone('America/Chicago', server_now) - interval '3 hours 30 minutes')::date
-- Do not expose service-role writes directly to the browser.
commit;
