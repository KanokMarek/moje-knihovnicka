-- Moje knihovnička – inicializační schéma pro Supabase (cloudový režim).
-- Spusť celý tento soubor v Supabase SQL editoru (projekt -> SQL -> New query).
-- Row Level Security zajistí, že každý uživatel vidí a mění jen svoje data.

-- PROFIL / NASTAVENÍ -------------------------------------------------------
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  active_theme text not null default 'fantasy',
  display_name text not null default ''
);

-- KNIHY --------------------------------------------------------------------
create table if not exists public.books (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  author text not null default '',
  cover_url text,
  page_count integer,
  genre text not null default 'fantasy',
  rating numeric,
  review text,
  favorite boolean not null default false,
  status text not null default 'want',
  current_page integer not null default 0,
  date_started date,
  date_finished date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists books_user_idx on public.books (user_id);
create index if not exists books_finished_idx on public.books (user_id, date_finished);

-- POZNÁMKY -----------------------------------------------------------------
create table if not exists public.notes (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  body text not null,
  page integer,
  created_at timestamptz not null default now()
);
create index if not exists notes_book_idx on public.notes (book_id);

-- ROČNÍ CÍLE ---------------------------------------------------------------
create table if not exists public.reading_years (
  user_id uuid not null references auth.users (id) on delete cascade,
  year integer not null,
  target_books integer,
  target_pages integer,
  primary key (user_id, year)
);

-- ROW LEVEL SECURITY -------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.notes enable row level security;
alter table public.reading_years enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own books" on public.books
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own notes" on public.notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own years" on public.reading_years
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
