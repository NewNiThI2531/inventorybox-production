-- Temporary shopping cart rows for cross-device pending shopping sessions.
-- Rows are promoted to public.items only when the user confirms checkout.

create table if not exists public.shopping_cart_items (
  id text primary key,
  name text not null,
  category text not null,
  quantity numeric not null default 1,
  unit text not null default 'piece',
  price numeric,
  paid_price numeric,
  image_url text,
  image_file_id text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_shopping_cart_items_updated_at on public.shopping_cart_items;
create trigger set_shopping_cart_items_updated_at
before update on public.shopping_cart_items
for each row execute function public.set_updated_at();

grant select, insert, update, delete on table public.shopping_cart_items to service_role;
