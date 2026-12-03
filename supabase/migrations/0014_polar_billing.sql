-- Facturación con Polar: activación única + suscripción mensual.
-- No se guardan datos de tarjeta: Polar es la fuente de verdad del cobro.
-- Tablas privadas (solo service_role): anon/authenticated completamente revocados.

create table if not exists public.polar_billing_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  name text,
  tenant_id uuid references public.tenants(id) on delete set null,
  panel_slug text,
  referral_code text,
  initial_order_id text unique,
  initial_paid_at timestamptz,
  initial_amount_cents integer,
  initial_currency text,
  subscription_id text,
  subscription_status text,
  subscription_ended_at timestamptz,
  trial_ends_at timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  access_status text not null default 'pending'
    check (access_status in ('pending', 'active', 'past_due', 'canceled', 'revoked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists polar_billing_accounts_tenant_id_idx
  on public.polar_billing_accounts (tenant_id)
  where tenant_id is not null;

create table if not exists public.polar_checkouts (
  id text primary key,
  billing_account_id uuid not null references public.polar_billing_accounts(id) on delete cascade,
  stage text not null check (stage in ('initial', 'subscription')),
  status text not null,
  product_id text not null,
  url text not null,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists polar_checkouts_account_idx
  on public.polar_checkouts (billing_account_id, created_at desc);

create table if not exists public.polar_orders (
  id text primary key,
  billing_account_id uuid references public.polar_billing_accounts(id) on delete set null,
  checkout_id text,
  customer_id text,
  product_id text,
  kind text not null default 'other'
    check (kind in ('initial', 'monthly', 'other')),
  status text not null,
  paid boolean not null default false,
  amount_cents integer not null default 0,
  currency text,
  billing_reason text,
  subscription_id text,
  metadata jsonb not null default '{}'::jsonb,
  referral_recorded_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists polar_orders_account_idx
  on public.polar_orders (billing_account_id, created_at desc);
create index if not exists polar_orders_subscription_idx
  on public.polar_orders (subscription_id)
  where subscription_id is not null;

create table if not exists public.polar_subscriptions (
  id text primary key,
  billing_account_id uuid references public.polar_billing_accounts(id) on delete set null,
  customer_id text,
  product_id text,
  status text not null,
  amount_cents integer not null default 0,
  currency text,
  recurring_interval text,
  recurring_interval_count integer,
  current_period_start timestamptz,
  current_period_end timestamptz,
  trial_start timestamptz,
  trial_end timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  ends_at timestamptz,
  ended_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists polar_subscriptions_account_idx
  on public.polar_subscriptions (billing_account_id, created_at desc);

create table if not exists public.polar_webhook_events (
  webhook_id text primary key,
  event_type text not null,
  status text not null default 'processing'
    check (status in ('processing', 'processed', 'failed')),
  attempts integer not null default 1,
  last_error text,
  received_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists polar_webhook_events_status_idx
  on public.polar_webhook_events (status, updated_at desc);

revoke all on public.polar_billing_accounts from anon, authenticated, PUBLIC;
revoke all on public.polar_checkouts from anon, authenticated, PUBLIC;
revoke all on public.polar_orders from anon, authenticated, PUBLIC;
revoke all on public.polar_subscriptions from anon, authenticated, PUBLIC;
revoke all on public.polar_webhook_events from anon, authenticated, PUBLIC;

alter table public.polar_billing_accounts enable row level security;
alter table public.polar_billing_accounts force row level security;
alter table public.polar_checkouts enable row level security;
alter table public.polar_checkouts force row level security;
alter table public.polar_orders enable row level security;
alter table public.polar_orders force row level security;
alter table public.polar_subscriptions enable row level security;
alter table public.polar_subscriptions force row level security;
alter table public.polar_webhook_events enable row level security;
alter table public.polar_webhook_events force row level security;

drop policy if exists polar_billing_accounts_deny_client on public.polar_billing_accounts;
create policy polar_billing_accounts_deny_client
  on public.polar_billing_accounts for all to anon, authenticated
  using (false) with check (false);

drop policy if exists polar_checkouts_deny_client on public.polar_checkouts;
create policy polar_checkouts_deny_client
  on public.polar_checkouts for all to anon, authenticated
  using (false) with check (false);

drop policy if exists polar_orders_deny_client on public.polar_orders;
create policy polar_orders_deny_client
  on public.polar_orders for all to anon, authenticated
  using (false) with check (false);

drop policy if exists polar_subscriptions_deny_client on public.polar_subscriptions;
create policy polar_subscriptions_deny_client
  on public.polar_subscriptions for all to anon, authenticated
  using (false) with check (false);

drop policy if exists polar_webhook_events_deny_client on public.polar_webhook_events;
create policy polar_webhook_events_deny_client
  on public.polar_webhook_events for all to anon, authenticated
  using (false) with check (false);
