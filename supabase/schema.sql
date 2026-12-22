-- ============================================================================
-- Banuvarada Badoota (ಭಾನುವಾರದ ಬಾಡೂಟ) — Supabase Database Schema & RLS
-- Paste this entire file into the Supabase SQL Editor and click "Run".
-- Idempotent: safe to re-run without destroying existing user orders.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ADMIN EMAIL HELPER
--    Keep in sync with `adminEmails` in `/config/kitchen.ts`.
-- ----------------------------------------------------------------------------
create or replace function public.is_kitchen_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = any (
    array[
      'owner@banuvaradabadoota.in',
      'banuvaradabadoota@gmail.com'
    ]
  );
$$;

-- Updated-at trigger helper
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. PROFILES (Linked to auth.users — auto-created on first Gmail login)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(public.profiles.full_name, excluded.full_name),
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 3. MENU ITEMS (Seeded Karnataka Non-Veg Menu)
-- ----------------------------------------------------------------------------
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  kannada_name text,
  category text not null,
  description text not null,
  price_inr integer not null check (price_inr > 0),
  aggregator_price_inr integer,
  spice_level text not null default 'Medium',
  prep_badge text,
  serves text,
  is_signature boolean not null default false,
  is_available boolean not null default true,
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists menu_items_updated_at on public.menu_items;
create trigger menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 4. SAVED DELIVERY ADDRESSES
-- ----------------------------------------------------------------------------
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  address_line text not null,
  landmark text,
  pincode text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_addresses_user_id on public.addresses (user_id);

drop trigger if exists addresses_updated_at on public.addresses;
create trigger addresses_updated_at
  before update on public.addresses
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 5. ORDERS & ORDER ITEMS
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references auth.users (id) on delete cascade,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  address_label text not null default 'Home',
  delivery_address text not null,
  landmark text,
  cooking_notes text,
  payment_mode text not null check (payment_mode in ('upi_on_delivery', 'cash_on_delivery')),
  status text not null default 'received' check (
    status in ('received', 'preparing', 'out_for_delivery', 'delivered')
  ),
  subtotal_inr integer not null check (subtotal_inr >= 0),
  delivery_fee_inr integer not null default 0 check (delivery_fee_inr >= 0),
  total_inr integer not null check (total_inr >= 0),
  estimated_savings_inr integer not null default 45,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user_id on public.orders (user_id);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at
  before update on public.orders
  for each row execute function public.handle_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  menu_item_id uuid references public.menu_items (id) on delete set null,
  item_name text not null,
  unit_price_inr integer not null check (unit_price_inr >= 0),
  quantity integer not null check (quantity > 0),
  line_total_inr integer not null check (line_total_inr >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

-- ----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.menu_items enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_kitchen_admin());

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Menu items policies (public read, admin write)
drop policy if exists "Anyone can view menu items" on public.menu_items;
create policy "Anyone can view menu items"
  on public.menu_items for select
  using (true);

drop policy if exists "Admins can manage menu items" on public.menu_items;
create policy "Admins can manage menu items"
  on public.menu_items for all
  using (public.is_kitchen_admin())
  with check (public.is_kitchen_admin());

-- Addresses policies
drop policy if exists "Users can manage own addresses" on public.addresses;
create policy "Users can manage own addresses"
  on public.addresses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Orders policies
drop policy if exists "Users can view own orders or admin all" on public.orders;
create policy "Users can view own orders or admin all"
  on public.orders for select
  using (auth.uid() = user_id or public.is_kitchen_admin());

drop policy if exists "Authenticated users can create own orders" on public.orders;
create policy "Authenticated users can create own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

drop policy if exists "Admins can update any order status" on public.orders;
create policy "Admins can update any order status"
  on public.orders for update
  using (public.is_kitchen_admin())
  with check (public.is_kitchen_admin());

-- Order items policies
drop policy if exists "Users can view own order items or admin all" on public.order_items;
create policy "Users can view own order items or admin all"
  on public.order_items for select
  using (
    public.is_kitchen_admin()
    or exists (
      select 1 from public.orders
      where public.orders.id = order_items.order_id
        and public.orders.user_id = auth.uid()
    )
  );

drop policy if exists "Users can insert own order items" on public.order_items;
create policy "Users can insert own order items"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders
      where public.orders.id = order_items.order_id
        and public.orders.user_id = auth.uid()
    )
  );

-- Enable realtime on orders so /orders/[id] & /admin can stay fresh (optional)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.orders;
  end if;
exception when duplicate_object then
  null;
end $$;

-- ----------------------------------------------------------------------------
-- 7. SEED AUTHENTIC KARNATAKA NON-VEG MENU
-- ----------------------------------------------------------------------------
insert into public.menu_items (
  id, slug, name, kannada_name, category, description,
  price_inr, aggregator_price_inr, spice_level, prep_badge, serves,
  is_signature, is_available, sort_order
) values
  (
    '11111111-1111-4111-8111-111111111101',
    'naati-koli-saaru-ragi-mudde-combo',
    'Naati Koli Saaru + Ragi Mudde Combo',
    'ನಾಟಿ ಕೋಳಿ ಸಾರು • ರಾಗಿ ಮುದ್ದೆ',
    'Badoota Combos',
    'Two steaming, ghee-brushed ragi mudde served alongside slow-simmered farm country chicken saaru tempered with roasted coriander, shallots, and stone-ground Byadagi masala.',
    290, 355, 'Medium', 'Slow-cooked', 'Serves 1', true, true, 1
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'sunday-badoota-feast-for-two',
    'The Sunday Badoota Feast',
    'ಭಾನುವಾರದ ಬಾಡೂಟದ ಎಲೆ',
    'Badoota Combos',
    'Our full banana-leaf tradition boxed warm for two: 2 Ragi Mudde, Donne Chicken Biryani, Naati Koli Saaru, cast-iron Mutton Pepper Dry, 2 boiled eggs, onion-raita & fresh banana leaf.',
    680, 820, 'Medium', 'Small Batch', 'Serves 2', true, true, 2
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'donne-chicken-biryani',
    'Donne Chicken Biryani (Nati Style)',
    'ದೊನ್ನೆ ಚಿಕನ್ ಬಿರಿಯಾನಿ',
    'Biryani & Mudde',
    'Fragrant short-grain jeera samba rice steamed in herb-mint-coriander masala with tender bone-in country chicken and cow ghee. Packed warm with cooling mosaru bajji & spicy sherva.',
    240, 295, 'Medium', 'Small Batch', 'Serves 1', true, true, 3
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'mutton-pepper-dry',
    'Mutton Pepper Dry (Cast-Iron Roast)',
    'ಮಟನ್ ಪೆಪ್ಪರ್ ಡ್ರೈ',
    'Dry Fries & Starters',
    'Tender bone-in goat braised in ginger-garlic stock, then dry-roasted in a seasoned cast-iron kadai with freshly cracked Tellicherry black pepper, caramelized shallots, and crisp curry leaves.',
    340, 410, 'Byadagi Fiery', 'Slow-cooked', 'Serves 2', true, true, 4
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'mutton-donne-biryani',
    'Mutton Donne Biryani',
    'ಮಟನ್ ದೊನ್ನೆ ಬಿರಿಯಾನಿ',
    'Biryani & Mudde',
    'Slow-braised tender mutton layered with spiced pudina-green chilli paste, whole garam masala, and aged jeera samba rice cooked in mutton bone broth and desi ghee.',
    360, 435, 'Byadagi Fiery', 'Small Batch', 'Serves 1', false, true, 5
  ),
  (
    '11111111-1111-4111-8111-111111111106',
    'nati-koli-roast',
    'Nati Koli Ghee Roast',
    'ನಾಟಿ ಕೋಳಿ ರೋಸ್ಟ್',
    'Dry Fries & Starters',
    'Country chicken simmered down until succulent and coated in a rich, glossy Byadagi chilli, tamarind, fenugreek, and pure cow ghee masala roast.',
    250, 305, 'Medium', 'Made to Order', 'Serves 1–2', false, true, 6
  ),
  (
    '11111111-1111-4111-8111-111111111107',
    'naati-koli-saaru',
    'Naati Koli Saaru (Village Curry)',
    'ನಾಟಿ ಕೋಳಿ ಸಾರು',
    'Naati Curries',
    'Our heirloom Sunday gravy — deeply aromatic thin curry built on roasted coconut, dry poppy seeds, cinnamon, shallots, and hand-pounded village spice mix.',
    230, 285, 'Byadagi Fiery', 'Slow-cooked', 'Serves 2', false, true, 7
  ),
  (
    '11111111-1111-4111-8111-111111111108',
    'boti-gojju-old-bengaluru',
    'Boti Gojju (Old Bengaluru Style)',
    'ಬೋಟಿ ಗೊಜ್ಜು',
    'Naati Curries',
    'Meticulously cleaned mutton boti slow-cooked over low flame with roasted sesame, grated kopra, green chilli, dill leaves (sabbasige), and bold black pepper.',
    260, 320, 'Byadagi Fiery', 'Small Batch', 'Serves 2', false, true, 8
  ),
  (
    '11111111-1111-4111-8111-111111111109',
    'malabar-parotta-mutton-kurma-combo',
    'Parotta & Mutton Kurma Combo',
    'ಪರೋಟಾ • ಮಟನ್ ಕುರ್ಮ',
    'Badoota Combos',
    'Two hand-layered, flaky golden parottas paired with rich coconut-poppy-seed Karnataka mutton kurma and a touch of caramelized shallot tempering.',
    340, 410, 'Medium', 'Fresh Tawa', 'Serves 1', false, true, 9
  ),
  (
    '11111111-1111-4111-8111-111111111110',
    'thatte-idli-naati-koli-combo',
    'Thatte Idli & Naati Koli Saaru',
    'ತಟ್ಟೆ ಇಡ್ಲಿ • ಕೋಳಿ ಸಾರು',
    'Badoota Combos',
    'Two pillow-soft, cloud-like Bidadi-style thatte idlis served with generous ladles of hot Naati Koli Saaru and a drizzle of fragrant homemade ghee.',
    210, 260, 'Mild', 'Fresh Steamed', 'Serves 1', false, true, 10
  ),
  (
    '11111111-1111-4111-8111-111111111111',
    'kundapura-egg-masala',
    'Kundapura Egg Masala',
    'ಮೊಟ್ಟೆ ಮಸಾಲಾ',
    'Naati Curries',
    'Two halved farm eggs nestled in a velvety coastal-Karnataka gravy of caramelized onions, roasted red chillies, grated coconut, and fresh curry leaves.',
    140, 185, 'Medium', 'Made to Order', 'Serves 1', false, true, 11
  ),
  (
    '11111111-1111-4111-8111-111111111112',
    'ragi-mudde-bassaru-ghee',
    'Ragi Mudde (2 Nos) with Bassaru & Ghee',
    'ರಾಗಿ ಮುದ್ದೆ • ಬಸ್ಸಾರು',
    'Biryani & Mudde',
    'Classic Mandya-style hand-rolled finger millet balls finished with pure ghee and paired with hearty greens bassaru and roasted chilli-garlic palya.',
    130, 170, 'Mild', 'Home Classic', 'Serves 1', false, true, 12
  )
on conflict (slug) do update set
  name = excluded.name,
  kannada_name = excluded.kannada_name,
  category = excluded.category,
  description = excluded.description,
  price_inr = excluded.price_inr,
  aggregator_price_inr = excluded.aggregator_price_inr,
  spice_level = excluded.spice_level,
  prep_badge = excluded.prep_badge,
  serves = excluded.serves,
  is_signature = excluded.is_signature,
  sort_order = excluded.sort_order,
  updated_at = now();
