-- Corrige la comisión de Polar al plan real de Sorin Labs (Starter):
-- 5% + US$0.50 por transacción. Reemplaza los valores sembrados por 0015.
-- Las tarjetas emitidas fuera de EE. UU. suman 1.5% que no se modela aquí.

update public.referral_commission_settings
set
  package_prices = coalesce(package_prices, '{}'::jsonb)
    || '{"polar_fee_fixed_usd": 0.5}'::jsonb,
  percentages = coalesce(percentages, '{}'::jsonb)
    || '{"polar_fee_percent": 5}'::jsonb,
  updated_at = now()
where is_active = true;
