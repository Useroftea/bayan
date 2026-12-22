-- The whole database of Bayan. Run it once in a new Supabase project.
-- Invitation codes are not here: make the first one in the SQL editor, the rest in the admin area.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles(
  id uuid primary key references auth.users on delete cascade,
  name text not null default '' check (char_length(name)<=60),
  role text not null default 'learner' check (role in ('learner','admin')),
  active boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen timestamptz,
  app_version text check (char_length(app_version)<=40),
  device text check (char_length(device)<=80));

create table public.invites(
  code text primary key check (char_length(code) between 8 and 40),
  role text not null default 'learner' check (role in ('learner','admin')),
  max_uses int not null default 1 check (max_uses between 1 and 1000),
  uses int not null default 0,
  note text not null default '' check (char_length(note)<=120),
  created_at timestamptz not null default now(),
  closed boolean not null default false);

create table public.progress(
  user_id uuid primary key references public.profiles on delete cascade,
  data jsonb not null check (pg_column_size(data) < 1500000),
  rev bigint not null default 1,
  updated_at timestamptz not null default now());

create table public.feedback(
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  kind text not null check (kind in ('bug','idea','text','other')),
  body text not null check (char_length(body) between 3 and 4000),
  page text check (char_length(page)<=200),
  device text check (char_length(device)<=300),
  version text check (char_length(version)<=40),
  status text not null default 'new' check (status in ('new','planned','doing','done','declined')),
  reply text check (char_length(reply)<=2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());
create index on public.feedback(user_id);
create index on public.feedback(status, created_at desc);

create table public.notices(
  id bigint generated always as identity primary key,
  body text not null check (char_length(body) between 3 and 500),
  shown boolean not null default true,
  created_at timestamptz not null default now());

create function private.is_active() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.profiles where id=(select auth.uid()) and active) $$;
create function private.is_admin() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.profiles where id=(select auth.uid()) and active and role='admin') $$;
grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon;
grant execute on function private.is_active(), private.is_admin() to authenticated;

create function private.new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,name) values(new.id,left(coalesce(new.raw_user_meta_data->>'name',new.raw_user_meta_data->>'full_name',''),60)) on conflict do nothing;
  return new;
end $$;
revoke all on function private.new_user() from public, anon, authenticated;
create trigger bayan_new_user after insert on auth.users for each row execute function private.new_user();

alter table public.profiles enable row level security;
alter table public.invites enable row level security;
alter table public.progress enable row level security;
alter table public.feedback enable row level security;
alter table public.notices enable row level security;

revoke all on public.profiles, public.invites, public.progress, public.feedback, public.notices from anon, authenticated;
grant select on public.profiles to authenticated;
grant update(name,app_version,device,last_seen) on public.profiles to authenticated;
grant select, insert, delete on public.invites to authenticated;
grant update(closed,note,max_uses) on public.invites to authenticated;
grant select on public.progress to authenticated;
grant select, delete on public.feedback to authenticated;
grant insert(kind,body,page,device,version) on public.feedback to authenticated;
grant update(status,reply,updated_at) on public.feedback to authenticated;
grant select, insert, delete on public.notices to authenticated;
grant update(shown,body) on public.notices to authenticated;

create policy "own profile or admin" on public.profiles for select to authenticated using (id=(select auth.uid()) or (select private.is_admin()));
create policy "edit own profile" on public.profiles for update to authenticated using (id=(select auth.uid())) with check (id=(select auth.uid()));
create policy "admin reads invites" on public.invites for select to authenticated using ((select private.is_admin()));
create policy "admin adds invites" on public.invites for insert to authenticated with check ((select private.is_admin()));
create policy "admin edits invites" on public.invites for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes invites" on public.invites for delete to authenticated using ((select private.is_admin()));
create policy "own progress" on public.progress for select to authenticated using (user_id=(select auth.uid()) and (select private.is_active()));
create policy "own feedback or admin" on public.feedback for select to authenticated using (user_id=(select auth.uid()) or (select private.is_admin()));
create policy "send feedback" on public.feedback for insert to authenticated with check (user_id=(select auth.uid()) and (select private.is_active()));
create policy "admin answers feedback" on public.feedback for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "delete own feedback or admin" on public.feedback for delete to authenticated using (user_id=(select auth.uid()) or (select private.is_admin()));
create policy "members read notices" on public.notices for select to authenticated using ((shown and (select private.is_active())) or (select private.is_admin()));
create policy "admin adds notices" on public.notices for insert to authenticated with check ((select private.is_admin()));
create policy "admin edits notices" on public.notices for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes notices" on public.notices for delete to authenticated using ((select private.is_admin()));

create function public.save_progress(p_data jsonb, p_rev bigint) returns bigint language plpgsql security definer set search_path='' as $$
declare r bigint; u uuid := auth.uid();
begin
  if u is null or not private.is_active() then raise exception 'not allowed' using errcode='42501'; end if;
  if jsonb_typeof(p_data)<>'object' or p_data->>'v' is distinct from '1' then raise exception 'not a progress file' using errcode='22023'; end if;
  if p_rev=0 then
    insert into public.progress(user_id,data) values(u,p_data) on conflict do nothing returning rev into r;
  else
    update public.progress set data=p_data,rev=rev+1,updated_at=now() where user_id=u and rev=p_rev returning rev into r;
  end if;
  update public.profiles set last_seen=now() where id=u;
  return coalesce(r,-1);
end $$;

create function private.use_code(p_user uuid, p_code text) returns text language plpgsql security definer set search_path='' as $$
declare i public.invites;
begin
  update public.invites set uses=uses+1 where code=upper(trim(p_code)) and not closed and uses<max_uses returning * into i;
  if not found then return null; end if;
  update public.profiles set active=true, role=case when i.role='admin' then 'admin' else role end where id=p_user;
  return i.role;
end $$;
revoke all on function private.use_code(uuid,text) from public, anon, authenticated;

create function public.redeem(p_code text) returns text language plpgsql security definer set search_path='' as $$
declare r text;
begin
  if auth.uid() is null then raise exception 'not allowed' using errcode='42501'; end if;
  r := private.use_code(auth.uid(), p_code);
  if r is null then perform pg_sleep(1); end if;
  return r;
end $$;

create function public.join_check(p_code text) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.invites where code=upper(trim(p_code)) and not closed and uses<max_uses) $$;
create function public.join_use(p_user uuid, p_code text) returns text language sql security definer set search_path='' as
$$ select private.use_code(p_user,p_code) $$;

create function public.delete_me() returns void language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'not allowed' using errcode='42501'; end if;
  delete from auth.users where id=auth.uid();
end $$;

create function public.set_member(p_user uuid, p_active boolean) returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.is_admin() then raise exception 'not allowed' using errcode='42501'; end if;
  if p_user=auth.uid() then raise exception 'You cannot close your own account here' using errcode='22023'; end if;
  update public.profiles set active=p_active where id=p_user;
end $$;

create function public.admin_report() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare r jsonb;
begin
  if not private.is_admin() then raise exception 'not allowed' using errcode='42501'; end if;
  with p as materialized (select pr.id,pr.name,pr.role,pr.active,pr.created_at,pr.last_seen,pr.app_version,pr.device,u.email,g.data,g.updated_at,
      case when jsonb_typeof(g.data->'log')='object' then g.data->'log' else '{}' end as log,
      case when jsonb_typeof(g.data->'cards')='object' then g.data->'cards' else '{}' end as cards,
      case when jsonb_typeof(g.data->'lessons')='object' then g.data->'lessons' else '{}' end as lessons,
      case when jsonb_typeof(g.data->'mistakes')='object' then g.data->'mistakes' else '{}' end as mistakes,
      case when jsonb_typeof(g.data->'readA')='object' then g.data->'readA' else '{}' end as reada,
      case when jsonb_typeof(g.data->'drill')='object' then g.data->'drill' else '{}' end as drill
    from public.profiles pr join auth.users u on u.id=pr.id left join public.progress g on g.user_id=pr.id),
  l as materialized (select p.id, e.key as d, (e.value#>>'{}')::numeric as n from p, jsonb_each(p.log) e where jsonb_typeof(e.value)='number')
  select jsonb_build_object(
    'people',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'email',p.email,'role',p.role,'active',p.active,'joined',p.created_at,'seen',greatest(p.last_seen,p.updated_at),'version',p.app_version,'device',p.device,
        'level',p.data#>>'{me,level}','minutes',p.data#>>'{me,min}','goal',p.data#>>'{me,goal}',
        'words',(select count(*) from jsonb_object_keys(p.cards)),
        'known',(select count(*) from jsonb_each(p.cards) c where case when jsonb_typeof(c.value->'i')='number' then (c.value->>'i')::numeric>=7 else false end),
        'lessons',(select count(*) from jsonb_object_keys(p.lessons)),
        'read',(select count(*) from jsonb_object_keys(p.reada)),
        'mistakes',(select count(*) from jsonb_object_keys(p.mistakes)),
        'days',(select count(*) from l where l.id=p.id),
        'week',(select coalesce(sum(l.n),0) from l where l.id=p.id and l.d>=to_char(now()-interval '6 days','YYYY-MM-DD'))) order by p.created_at),'[]') from p),
    'daily',(select coalesce(jsonb_agg(jsonb_build_object('d',z.d,'people',z.n,'answers',z.a) order by z.d),'[]') from
        (select l.d,count(*) as n,sum(l.n) as a from l where l.d>=to_char(now()-interval '29 days','YYYY-MM-DD') group by 1) z),
    'hard',(select coalesce(jsonb_agg(z.x),'[]') from (select jsonb_build_object('kind',split_part(m.key,':',1),'q',left(m.value#>>'{q,prompt}',160),'why',left(m.value#>>'{q,why}',220),'people',count(*)) as x from p, jsonb_each(p.mistakes) m group by m.key,m.value#>>'{q,prompt}',m.value#>>'{q,why}' order by count(*) desc, m.key limit 15) z),
    'skills',(select coalesce(jsonb_object_agg(z.k,jsonb_build_array(z.a,z.b)),'{}') from (select d.key as k,sum(case when jsonb_typeof(d.value->0)='number' then (d.value->>0)::numeric end) as a,sum(case when jsonb_typeof(d.value->1)='number' then (d.value->>1)::numeric end) as b from p, jsonb_each(p.drill) d where jsonb_typeof(d.value)='array' group by 1) z)
  ) into r;
  return r;
end $$;

revoke all on function public.save_progress(jsonb,bigint), public.redeem(text), public.join_check(text), public.join_use(uuid,text), public.delete_me(), public.set_member(uuid,boolean), public.admin_report() from public, anon, authenticated;
grant execute on function public.save_progress(jsonb,bigint), public.redeem(text), public.delete_me(), public.set_member(uuid,boolean), public.admin_report() to authenticated;
grant execute on function public.join_check(text), public.join_use(uuid,text) to service_role;
