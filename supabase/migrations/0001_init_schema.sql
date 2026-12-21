-- Aplicada no projeto Supabase "assiste-logo" (vjldorpaiicribhsytpy)

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique default upper(substr(md5(random()::text), 1, 8)),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index on public.group_members (user_id);

create table public.titles (
  media_type text not null check (media_type in ('movie','tv')),
  tmdb_id integer not null,
  title text not null,
  original_title text,
  year integer,
  overview text,
  poster_path text,
  backdrop_path text,
  genres text[] not null default '{}',
  seasons integer,
  updated_at timestamptz not null default now(),
  primary key (media_type, tmdb_id)
);

-- season_number null = título inteiro (status + nota "geral"); número = nota daquela temporada.
create table public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  media_type text not null,
  tmdb_id integer not null,
  season_number integer check (season_number is null or season_number >= 0),
  status text not null default 'want' check (status in ('want','watching','watched')),
  rating numeric(3,1) check (rating is null or (rating >= 0 and rating <= 10 and rating * 2 = round(rating * 2))),
  review text,
  suggested_by uuid[] not null default '{}',
  watched_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (media_type, tmdb_id) references public.titles(media_type, tmdb_id) on delete cascade
);
create unique index entries_unique on public.entries (user_id, media_type, tmdb_id, coalesce(season_number, -1));
create index on public.entries (media_type, tmdb_id);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.shares_group_with(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select other = auth.uid() or exists (
    select 1 from group_members a join group_members b on a.group_id = b.group_id
    where a.user_id = auth.uid() and b.user_id = other
  );
$$;

create function public.is_group_member(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from group_members where group_id = g and user_id = auth.uid());
$$;

create function public.join_group(code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare g uuid;
begin
  select id into g from groups where invite_code = upper(trim(code));
  if g is null then raise exception 'Código de convite inválido'; end if;
  insert into group_members (group_id, user_id) values (g, auth.uid()) on conflict do nothing;
  return g;
end $$;

create function public.create_group(group_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare g uuid;
begin
  insert into groups (name, created_by) values (group_name, auth.uid()) returning id into g;
  insert into group_members (group_id, user_id) values (g, auth.uid());
  return g;
end $$;

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.titles enable row level security;
alter table public.entries enable row level security;

create policy "ver perfis do grupo" on public.profiles for select to authenticated using (public.shares_group_with(id));
create policy "editar o próprio perfil" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "ver meus grupos" on public.groups for select to authenticated using (public.is_group_member(id));
create policy "ver membros dos meus grupos" on public.group_members for select to authenticated using (public.is_group_member(group_id));
create policy "sair do grupo" on public.group_members for delete to authenticated using (user_id = auth.uid());
create policy "catálogo visível" on public.titles for select to authenticated using (true);
create policy "catálogo gravável" on public.titles for insert to authenticated with check (true);
create policy "catálogo atualizável" on public.titles for update to authenticated using (true) with check (true);
create policy "ver entradas do grupo" on public.entries for select to authenticated using (public.shares_group_with(user_id));
create policy "criar minhas entradas" on public.entries for insert to authenticated with check (user_id = auth.uid());
create policy "editar minhas entradas" on public.entries for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "apagar minhas entradas" on public.entries for delete to authenticated using (user_id = auth.uid());

revoke execute on function public.join_group(text), public.create_group(text), public.shares_group_with(uuid), public.is_group_member(uuid) from public, anon;
grant execute on function public.join_group(text), public.create_group(text), public.shares_group_with(uuid), public.is_group_member(uuid) to authenticated;
