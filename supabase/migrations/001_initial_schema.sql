-- Etrafımdakiler — Supabase şeması
-- Supabase Dashboard → SQL Editor'da bu dosyayı çalıştır.

-- ── Tablolar ────────────────────────────────────────────────

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  emoji text not null default '📦',
  color text not null default 'slate',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists categories_name_lower_idx
  on public.categories (lower(trim(name)));

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete cascade,
  title text not null,
  description text,
  taken_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists items_category_id_idx on public.items (category_id);
create index if not exists items_taken_at_idx on public.items (taken_at desc nulls last);
create index if not exists items_created_at_idx on public.items (created_at desc);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items (id) on delete cascade,
  url text not null,
  public_id text,
  caption text,
  width integer,
  height integer,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists photos_item_id_idx on public.photos (item_id, sort_order);

-- ── updated_at tetikleyicisi ────────────────────────────────

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists items_set_updated_at on public.items;
create trigger items_set_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

drop trigger if exists photos_set_updated_at on public.photos;
create trigger photos_set_updated_at
  before update on public.photos
  for each row execute function public.set_updated_at();

-- ── Varsayılan kategoriler ────────────────────────────────────

do $$
begin
  if not exists (select 1 from public.categories limit 1) then
    insert into public.categories (name, emoji, color, is_default) values
      ('Bitkiler',  '🌿', 'lime',    true),
      ('Ağaçlar',   '🌳', 'emerald', true),
      ('Hayvanlar', '🐾', 'amber',   true);
  end if;
end $$;

-- ── Row Level Security ────────────────────────────────────────
-- API route'ları service role ile çalışır (RLS bypass).
-- Doğrudan anon/authenticated erişim kapalı kalır.

alter table public.categories enable row level security;
alter table public.items enable row level security;
alter table public.photos enable row level security;
