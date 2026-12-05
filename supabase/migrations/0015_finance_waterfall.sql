-- Alinea la configuración de comisiones con los precios reales de Polar:
-- activación única de $120 y mensualidad de $30.
-- Agrega la comisión de tarjeta de Polar (4% + $0.40) a la configuración
-- existente dentro de los jsonb, sin crear columnas nuevas.

update public.referral_commission_settings
set
  initial_setup_price_usd = 120.00,
  package_prices = coalesce(package_prices, '{}'::jsonb)
    || '{"initial_setup": 120, "polar_fee_fixed_usd": 0.4}'::jsonb,
  percentages = coalesce(percentages, '{}'::jsonb)
    || '{"polar_fee_percent": 4}'::jsonb,
  updated_at = now()
where is_active = true;
