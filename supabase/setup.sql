-- Site Branding Studio on Supabase. Run once in the SQL editor of an empty project. It is safe to run again.
-- Tables live in the schema "studio", which the public API cannot reach. Every read and write goes through the functions below.
create schema if not exists studio;
revoke all on schema studio from public, anon, authenticated;

create table if not exists studio.members(id uuid primary key references auth.users(id) on delete cascade, name text not null, email text, role text not null check (role in ('owner','editor','guest')), invite uuid, made timestamptz not null default now(), seen timestamptz, off boolean not null default false);
create table if not exists studio.invites(id uuid primary key default gen_random_uuid(), h text unique not null, role text not null check (role in ('owner','editor','guest')), label text not null default '', by uuid, made timestamptz not null default now(), exp timestamptz not null, off boolean not null default false);
create table if not exists studio.docs(col text not null, id text not null, val jsonb not null, by uuid, at timestamptz not null default now(), primary key(col,id));
create table if not exists studio.log(n bigint generated always as identity primary key, at timestamptz not null default now(), who uuid, act text not null, what text not null default '');
create table if not exists studio.snapshots(day date primary key, docs jsonb not null);
create table if not exists studio.setup(one boolean primary key default true check (one), code text not null);
insert into studio.setup(code) values (left(replace(gen_random_uuid()::text,'-',''),16)) on conflict do nothing;
alter table studio.members enable row level security; alter table studio.invites enable row level security; alter table studio.docs enable row level security;
alter table studio.log enable row level security; alter table studio.snapshots enable row level security; alter table studio.setup enable row level security;

/* ---------- helpers, not reachable from outside ---------- */
create or replace function studio.role() returns text language sql stable security definer set search_path='' as
$$ select m.role from studio.members m where m.id=(select auth.uid()) and not m.off $$;
create or replace function studio.team() returns boolean language sql stable security definer set search_path='' as $$ select coalesce(studio.role() in ('owner','editor'),false) $$;
create or replace function studio.need(p text) returns text language plpgsql stable security definer set search_path='' as $$
declare r text:=studio.role(); begin
  if r is null then raise exception 'Sign in first' using errcode='28000'; end if;
  if (p='team' and r='guest') or (p='owner' and r<>'owner') then raise exception 'You do not have access to this' using errcode='42501'; end if; return r; end $$;
create or replace function studio.note(a text,w text default '') returns void language sql security definer set search_path='' as
$$ insert into studio.log(who,act,what) values(auth.uid(),a,left(coalesce(w,''),200)) $$;
create or replace function studio.sha(t text) returns text language sql immutable set search_path='' as $$ select encode(sha256(convert_to(t,'UTF8')),'hex') $$;
create or replace function studio.known(c text) returns boolean language sql immutable set search_path='' as
$$ select c in ('items','names','versions','vendors','assign','ground','proposals','chosen','visits','rules','signs','sites','votes','notes','speech','cost') $$;
create or replace function studio.secret(c text) returns boolean language sql immutable set search_path='' as $$ select c in ('cost','vendors','assign','versions') $$;
-- what a guest receives never carries a price or a vendor
create or replace function studio.strip(c text,v jsonb) returns jsonb language sql immutable set search_path='' as
$$ select case c when 'items' then v-'v' when 'proposals' then v-'v'-'pr' else v end $$;
create or replace function studio.tell(c text,i text,v jsonb) returns void language plpgsql security definer set search_path='' as $$
declare big boolean:=v is not null and octet_length(v::text)>180000; begin
  perform realtime.send(jsonb_build_object('c',c,'i',i,'v',case when big then null else v end,'gone',v is null,'big',big),'doc','studio-team',true);
  if not studio.secret(c) then perform realtime.send(jsonb_build_object('c',c,'i',i,'v',case when big then null else studio.strip(c,v) end,'gone',v is null,'big',big),'doc','studio-guest',true); end if;
exception when others then raise warning 'studio live update: %',sqlerrm; end $$;
create or replace function studio.kick(u uuid) returns void language plpgsql security definer set search_path='' as
$$ begin perform realtime.send(jsonb_build_object('u',u),'kick','studio-guest',true); perform realtime.send(jsonb_build_object('u',u),'kick','studio-team',true); exception when others then null; end $$;
create or replace function studio.invite(t text) returns studio.invites language plpgsql stable security definer set search_path='' as $$
declare i studio.invites; begin select * into i from studio.invites where h=studio.sha(coalesce(t,'')) and not off and exp>now(); if i.id is null then raise exception 'This link has ended. Ask for a new one.' using errcode='P0002'; end if; return i; end $$;
revoke all on all functions in schema studio from public, anon, authenticated;

/* ---------- what the website may call ---------- */
create or replace function public.studio_me() returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('user',(select jsonb_build_object('id',m.id,'name',m.name,'email',coalesce(m.email,''),'role',m.role) from studio.members m where m.id=auth.uid() and not m.off),'setup',not exists(select 1 from studio.members where role='owner' and not off)) $$;

create or replace function public.studio_claim(code text,name text) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); n text:=left(btrim(coalesce(name,'')),60); begin
  if u is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sign in first' using errcode='28000'; end if; perform pg_advisory_xact_lock(71001);
  if exists(select 1 from studio.members where role='owner' and not off) then raise exception 'This studio already has an owner'; end if;
  if not exists(select 1 from studio.setup s where s.code=btrim(coalesce(studio_claim.code,''))) then raise exception 'That setup code is not right'; end if; if n='' then raise exception 'Write your name'; end if;
  insert into studio.members(id,name,email,role) values(u,n,auth.jwt()->>'email','owner') on conflict(id) do update set role='owner',off=false,name=excluded.name; perform studio.note('setup'); end $$;

create or replace function public.studio_invite(role text,label text default '',days int default 14) returns jsonb language plpgsql security definer set search_path='' as $$
declare r text:=studio.need('team'); t text:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''); d int; i uuid; begin
  if role is null or role not in ('owner','editor','guest') then raise exception 'Choose who this link is for'; end if; if role<>'guest' and r<>'owner' then raise exception 'Only the owner can invite team members' using errcode='42501'; end if;
  d:=case when role='guest' then least(60,greatest(1,coalesce(days,14))) else 7 end;
  insert into studio.invites(h,role,label,by,exp) values(studio.sha(t),studio_invite.role,left(btrim(coalesce(studio_invite.label,'')),60),auth.uid(),now()+make_interval(days=>d)) returning id into i; perform studio.note('invite '||role,label); return jsonb_build_object('id',i,'token',t,'days',d); end $$;

create or replace function public.studio_invite_look(token text) returns jsonb language plpgsql stable security definer set search_path='' as
$$ declare i studio.invites:=studio.invite(token); begin return jsonb_build_object('role',i.role,'label',i.label,'reset',false,'name','','email',''); end $$;

create or replace function public.studio_join(token text,name text) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); i studio.invites; n text:=left(btrim(regexp_replace(coalesce(name,''),'[[:cntrl:]]',' ','g')),60); was studio.members; begin
  if u is null then raise exception 'Sign in first' using errcode='28000'; end if; i:=studio.invite(token); if n='' then raise exception 'Write your name'; end if; select * into was from studio.members where id=u;
  if i.role='guest' then
    if was.id is not null then raise exception 'You are already in the studio'; end if; if (select count(*) from studio.members where invite=i.id)>=200 then raise exception 'This link was used too many times. Ask for a new one.'; end if;
    insert into studio.members(id,name,email,role,invite) values(u,n,auth.jwt()->>'email','guest',i.id);
  else
    if coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Create an account with your work email first'; end if;
    update studio.invites set off=true where id=i.id and not off; if not found then raise exception 'This link has ended. Ask for a new one.' using errcode='P0002'; end if;
    if was.off then raise exception 'Your access was removed. Ask the owner.' using errcode='42501'; end if;
    insert into studio.members(id,name,email,role,invite) values(u,n,auth.jwt()->>'email',i.role,i.id) on conflict(id) do update set role=case when studio.members.role='owner' then 'owner' else excluded.role end,name=excluded.name,invite=excluded.invite;
  end if; perform studio.note('joined',i.role); end $$;

create or replace function public.studio_people() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare r text:=studio.need('team'); begin return jsonb_build_object(
  'users',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'email',email,'role',role,'seen',extract(epoch from seen)*1000,'off',off) order by made) from studio.members),'[]'),
  'invites',coalesce((select jsonb_agg(jsonb_build_object('id',id,'role',role,'label',label,'exp',extract(epoch from exp)*1000) order by made desc) from studio.invites where not off and exp>now() and (r='owner' or role='guest')),'[]')); end $$;

create or replace function public.studio_person(who uuid,off boolean default null,role text default null) returns void language plpgsql security definer set search_path='' as $$
declare r text:=studio.need('team'); t studio.members; begin select * into t from studio.members where id=who; if t.id is null then raise exception 'No such person'; end if; if t.id=auth.uid() then raise exception 'You cannot change your own access'; end if;
  if r<>'owner' and t.role<>'guest' then raise exception 'Only the owner can change team members' using errcode='42501'; end if;
  if studio_person.role is not null then if r<>'owner' or t.role='guest' or studio_person.role not in ('owner','editor') then raise exception 'That change is not possible'; end if; update studio.members m set role=studio_person.role where m.id=who; end if;
  if studio_person.off is not null then update studio.members m set off=studio_person.off where m.id=who; end if; perform studio.note(case when studio_person.off then 'access off' else 'access changed' end,t.name); perform studio.kick(who); end $$;

create or replace function public.studio_invite_off(id uuid) returns void language plpgsql security definer set search_path='' as $$
declare r text:=studio.need('team'); i studio.invites; g uuid; begin select * into i from studio.invites v where v.id=studio_invite_off.id; if i.id is null or (i.role<>'guest' and r<>'owner') then raise exception 'No such link'; end if; update studio.invites v set off=true where v.id=i.id;
  if i.role='guest' then for g in update studio.members m set off=true where m.invite=i.id and m.role='guest' returning m.id loop perform studio.kick(g); end loop; end if; perform studio.note('link ended',i.label); end $$;

-- the whole studio as this person may see it. The first team member of the day also leaves a copy to go back to.
create or replace function public.studio_load() returns jsonb language plpgsql security definer set search_path='' as $$
declare r text:=studio.need('any'); o jsonb; begin update studio.members set seen=now() where id=auth.uid();
  if r<>'guest' and not exists(select 1 from studio.snapshots where day=current_date) then insert into studio.snapshots select current_date,coalesce(jsonb_agg(to_jsonb(d)),'[]') from studio.docs d on conflict do nothing; delete from studio.snapshots where day not in (select day from studio.snapshots order by day desc limit 14); delete from studio.log where n<=(select max(n) from studio.log)-20000; end if;
  select coalesce(jsonb_object_agg(col,x),'{}') into o from (select col,jsonb_object_agg(id,case when r='guest' then studio.strip(col,val) else val end) x from studio.docs where r<>'guest' or not studio.secret(col) group by col) q; return o; end $$;
create or replace function public.studio_one(col text,id text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare r text:=studio.need('any'); begin if r='guest' and studio.secret(col) then raise exception 'You do not have access to this' using errcode='42501'; end if; return (select case when r='guest' then studio.strip(d.col,d.val) else d.val end from studio.docs d where d.col=studio_one.col and d.id=studio_one.id); end $$;

create or replace function public.studio_save(col text,id text,val jsonb) returns void language plpgsql security definer set search_path='' as $$
declare r text:=studio.need('any'); u uuid:=auth.uid(); v jsonb:=val; b uuid; begin
  if not studio.known(col) or id is null or id !~ '^[A-Za-z0-9_-]{1,120}$' then raise exception 'Not found'; end if; if v is null or jsonb_typeof(v)<>'object' then raise exception 'The request could not be read'; end if; if octet_length(v::text)>1500000 then raise exception 'That is too large'; end if;
  if r='guest' then
    if col not in ('notes','votes') then raise exception 'You can look, but not change this' using errcode='42501'; end if; if octet_length(v::text)>8000 then raise exception 'That is too large'; end if;
    perform pg_advisory_xact_lock(hashtext(col||'/'||id)); select d.by into b from studio.docs d where d.col=studio_save.col and d.id=studio_save.id; if found and b is distinct from u then raise exception 'You can look, but not change this' using errcode='42501'; end if;
    if (select count(*) from studio.docs d where d.by=u)>=300 then raise exception 'Too many notes'; end if; v:=v||jsonb_build_object('n',(select m.name from studio.members m where m.id=u)); end if;
  insert into studio.docs as d(col,id,val,by) values(studio_save.col,studio_save.id,v,u) on conflict on constraint docs_pkey do update set val=excluded.val,at=now(),by=case when d.col in ('notes','votes') then d.by else excluded.by end; perform studio.tell(col,id,v); end $$;
create or replace function public.studio_delete(col text,id text) returns void language plpgsql security definer set search_path='' as $$
declare r text:=studio.need('any'); begin delete from studio.docs d where d.col=studio_delete.col and d.id=studio_delete.id and (r<>'guest' or (d.col in ('notes','votes') and d.by=auth.uid()));
  if found then perform studio.tell(col,id,null); if col<>'items' then perform studio.note('delete',col||'/'||id); end if; elsif r='guest' then raise exception 'You can look, but not change this' using errcode='42501'; end if; end $$;
create or replace function public.studio_backup() returns jsonb language plpgsql security definer set search_path='' as
$$ begin perform studio.need('owner'); perform studio.note('backup'); return jsonb_build_object('kind','sbs-server','at',now(),'docs',(select coalesce(jsonb_agg(to_jsonb(d)),'[]') from studio.docs d)); end $$;

-- only for you, in the SQL editor:  select studio.restore('2026-12-28');
create or replace function studio.restore(d date) returns text language plpgsql set search_path='' as $$
declare s jsonb; begin select docs into s from studio.snapshots where day=d; if s is null then return 'There is no copy for that day'; end if; delete from studio.docs where true; insert into studio.docs select * from jsonb_populate_recordset(null::studio.docs,s); return jsonb_array_length(s)||' records are back. Ask everyone to reload the page.'; end $$;
revoke all on function studio.restore(date) from public, anon, authenticated;

/* used by the storage and live rules, which run as the visitor. They tell nothing but yes or no about the visitor. */
create or replace function public.studio_is(what text) returns boolean language sql stable security definer set search_path='' as $$ select case what when 'team' then studio.team() when 'member' then studio.role() is not null else false end $$;

do $$ declare f regprocedure; begin for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'studio\_%' loop execute format('revoke all on function %s from public, anon, authenticated',f); execute format('grant execute on function %s to authenticated',f); end loop; end $$;
grant execute on function public.studio_me() to anon; grant execute on function public.studio_invite_look(text) to anon;

/* ---------- files ---------- */
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('studio','studio',false,41943040,array['image/png','image/jpeg','image/webp','image/gif','audio/*','video/mp4','video/webm','video/quicktime','application/pdf','model/gltf-binary'])
  on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "studio files read" on storage.objects; drop policy if exists "studio files add" on storage.objects;
create policy "studio files read" on storage.objects for select to authenticated using (bucket_id='studio' and case when name like 'shared/%' then (select public.studio_is('member')) else (select public.studio_is('team')) end);
create policy "studio files add" on storage.objects for insert to authenticated with check (bucket_id='studio' and name ~ '^(shared|team)/[a-f0-9]{32}$' and (select public.studio_is('team')));

/* ---------- live updates ---------- */
-- studio-team: changes for the team. studio-guest: the same without prices and vendors. studio-room: where people are.
-- Only the database writes to the first two, so nobody can fake a change.
drop policy if exists "studio live read" on realtime.messages; drop policy if exists "studio live send" on realtime.messages;
create policy "studio live read" on realtime.messages for select to authenticated using (case (select realtime.topic()) when 'studio-team' then (select public.studio_is('team')) when 'studio-guest' then (select public.studio_is('member')) when 'studio-room' then (select public.studio_is('member')) else false end);
create policy "studio live send" on realtime.messages for insert to authenticated with check ((select realtime.topic())='studio-room' and (select public.studio_is('member')));

notify pgrst, 'reload schema';
select case when exists(select 1 from studio.members where role='owner' and not off) then 'Ready. The studio already has an owner.' else 'Ready. Your setup code: '||(select code from studio.setup) end as result;
