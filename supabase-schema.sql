-- Esquema inicial orientativo para Supabase.
-- Revisa las políticas y prueba con cuentas distintas antes de producción.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null check (role in ('student','owner')),
  city text,
  study text,
  budget_monthly integer,
  bio text,
  created_at timestamptz not null default now()
);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  city text not null,
  area text,
  property_type text not null,
  price_monthly integer not null check (price_monthly > 0),
  availability text,
  description text not null,
  image_paths text[] not null default '{}',
  status text not null default 'published' check (status in ('draft','published','paused')),
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  listing_id uuid references public.listings(id) on delete set null,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.messages enable row level security;

create policy "Profiles are viewable by everyone"
on public.profiles for select using (true);
create policy "Users insert own profile"
on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile"
on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Published listings are viewable by everyone"
on public.listings for select using (status = 'published' or auth.uid() = owner_id);
create policy "Owners create own listings"
on public.listings for insert with check (auth.uid() = owner_id);
create policy "Owners update own listings"
on public.listings for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Owners delete own listings"
on public.listings for delete using (auth.uid() = owner_id);

create policy "Participants read messages"
on public.messages for select using (auth.uid() = sender_id or auth.uid() = recipient_id);
create policy "Authenticated users send messages as themselves"
on public.messages for insert with check (auth.uid() = sender_id);
