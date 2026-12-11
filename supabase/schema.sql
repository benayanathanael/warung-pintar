-- Jalankan sekali di Supabase: SQL Editor > New query > tempel > Run.
-- Sudah pernah menjalankan versi lama? Cukup jalankan ini:
--   alter table public.sales add column if not exists payment text check (payment in ('tunai', 'qris'));
-- Setiap warung hanya bisa melihat dan mengubah datanya sendiri (Row Level Security).

create table public.products (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  price bigint not null check (price >= 0),
  unit text not null default 'pcs' check (char_length(unit) <= 20),
  perishable boolean not null default false,
  shelf_life_days int check (shelf_life_days >= 1),
  photo text check (char_length(photo) <= 70000),
  emoji text check (char_length(emoji) <= 30),
  updated_at timestamptz not null,
  deleted boolean not null default false,
  server_at timestamptz not null default now()
);

create table public.sales (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null,
  total bigint not null check (total >= 0),
  payment text check (payment in ('tunai', 'qris')),
  items jsonb not null check (jsonb_typeof(items) = 'array' and pg_column_size(items) <= 100000),
  updated_at timestamptz not null,
  deleted boolean not null default false,
  server_at timestamptz not null default now()
);

create table public.stock_moves (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  product_id uuid not null,
  qty int not null check (qty <> 0),
  reason text not null check (reason in ('awal', 'masuk', 'koreksi', 'buang')),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted boolean not null default false,
  server_at timestamptz not null default now()
);

-- Data yang lebih lama tidak boleh menimpa yang lebih baru; catat waktu sampai di server.
create or replace function public.keep_newest() returns trigger language plpgsql as $$
begin
  if new.updated_at < old.updated_at then
    return null;
  end if;
  new.server_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['products', 'sales', 'stock_moves'] loop
    execute format('create index on public.%I (owner_id, server_at)', t);
    execute format('create trigger keep_newest before update on public.%I for each row execute function public.keep_newest()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "lihat punya sendiri" on public.%I for select to authenticated using (owner_id = auth.uid())', t);
    execute format('create policy "tambah punya sendiri" on public.%I for insert to authenticated with check (owner_id = auth.uid())', t);
    execute format('create policy "ubah punya sendiri" on public.%I for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid())', t);
  end loop;
end $$;
