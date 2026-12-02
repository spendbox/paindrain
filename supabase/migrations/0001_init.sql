-- Synapse database. Run in Supabase: SQL Editor -> paste -> Run.
-- Row Level Security is ON for every table. The website's server uses the service role key,
-- which bypasses RLS; the policies below protect data when users/providers log in directly (phone + OTP).

create extension if not exists pgcrypto;

-- People using the app (linked to Supabase Auth phone login)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text unique,
  full_name text,
  age int check (age between 1 and 120),
  sex text check (sex in ('female','male')),
  city text,
  conditions text[] not null default '{}',
  consent_health_data boolean not null default false,
  consent_at timestamptz,
  created_at timestamptz not null default now()
);

-- Physios, doctors, labs, pharmacies. Not live until an admin has checked the licence.
create table public.providers (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  type text not null check (type in ('physio','doctor','lab','pharmacy')),
  name text not null,
  licence_number text not null,
  verified boolean not null default false,
  verified_by uuid references auth.users(id),
  verified_at timestamptz,
  city text not null default 'Lagos',
  area text,
  modes text[] not null default '{}',
  fees jsonb not null default '{}',
  availability jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table public.pain_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  answers jsonb not null,
  status text not null check (status in ('urgent','ok')),
  created_at timestamptz not null default now()
);

-- Every urgent danger-check result, kept for safety review.
create table public.danger_flags (
  id uuid primary key default gen_random_uuid(),
  pain_check_id uuid,
  user_id uuid references public.users(id) on delete set null,
  reasons text[] not null,
  reviewed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  score int not null check (score between 0 and 10),
  note text,
  entry_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  provider_id uuid references public.providers(id),
  provider_ref text,               -- used while providers are still sample data
  type text not null check (type in ('physio','doctor','lab')),
  patient_name text not null,
  phone text not null,
  mode text not null,
  preferred_time text,
  scheduled_at timestamptz,
  address text,
  note text,
  status text not null default 'requested'
    check (status in ('requested','confirmed','declined','completed','cancelled')),
  price_naira int,
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.products (
  id text primary key,
  name text not null,
  category text not null check (category in ('medicine','topical','aid')),
  price_naira int not null check (price_naira > 0),
  stock int not null default 0,
  warnings text[] not null default '{}',
  max_per_order int not null,
  max_per_month int,
  active boolean not null default true,
  -- Hard rule: controlled painkillers can never be added.
  constraint no_controlled_drugs check (
    lower(id || ' ' || name) !~ '(tramadol|codeine|morphine|pentazocine|pethidine|oxycodone|fentanyl|hydrocodone|tapentadol|diazepam)'
  )
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  phone text not null,
  pharmacy_id uuid references public.providers(id),
  delivery_address text not null,
  total_naira int not null,
  status text not null default 'awaiting_payment'
    check (status in ('awaiting_payment','paid','with_pharmacy','delivered','cancelled')),
  created_at timestamptz not null default now()
);
create index on public.orders (phone, created_at);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  quantity int not null check (quantity > 0)
);

-- Orders the server refused (safety answers, limits). Kept for review.
create table public.blocked_orders (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  reasons jsonb not null,
  created_at timestamptz not null default now()
);

create table public.purchase_limits (
  user_id uuid not null references public.users(id) on delete cascade,
  product_id text not null,
  month date not null,
  quantity int not null default 0,
  primary key (user_id, product_id, month)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id),
  booking_id uuid references public.bookings(id),
  paystack_reference text unique not null,
  amount_naira int not null,
  status text not null default 'pending' check (status in ('pending','success','failed','refunded')),
  created_at timestamptz not null default now()
);

-- ---------- Row Level Security ----------
alter table public.users enable row level security;
alter table public.providers enable row level security;
alter table public.pain_checks enable row level security;
alter table public.danger_flags enable row level security;
alter table public.diary_entries enable row level security;
alter table public.bookings enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.blocked_orders enable row level security;
alter table public.purchase_limits enable row level security;
alter table public.payments enable row level security;

-- Users see and edit only their own data.
create policy "own profile" on public.users for all using (id = auth.uid()) with check (id = auth.uid());
create policy "own checks" on public.pain_checks for select using (user_id = auth.uid());
create policy "own diary" on public.diary_entries for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own bookings" on public.bookings for select using (user_id = auth.uid());
create policy "own orders" on public.orders for select using (user_id = auth.uid());
create policy "own order items" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "own payments" on public.payments for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
      or exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = auth.uid()));

-- Anyone can see verified providers and active products.
create policy "public verified providers" on public.providers for select using (verified = true);
create policy "provider sees self" on public.providers for select using (auth_user_id = auth.uid());
create policy "public products" on public.products for select using (active = true);

-- Providers see only bookings made with them, and can update their status.
create policy "provider bookings" on public.bookings for select
  using (exists (select 1 from public.providers p where p.id = provider_id and p.auth_user_id = auth.uid() and p.verified));
create policy "provider updates booking" on public.bookings for update
  using (exists (select 1 from public.providers p where p.id = provider_id and p.auth_user_id = auth.uid() and p.verified));

-- A provider may read a patient's diary only when there is a booking between them.
create policy "provider reads linked diary" on public.diary_entries for select
  using (exists (
    select 1 from public.bookings b join public.providers p on p.id = b.provider_id
    where b.user_id = diary_entries.user_id and p.auth_user_id = auth.uid() and p.verified
      and b.status in ('confirmed','completed')
  ));

-- danger_flags, blocked_orders, purchase_limits: no policies = only the server/admin can read them.
