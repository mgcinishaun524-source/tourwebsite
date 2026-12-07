-- Explicit premium package pricing metadata.
-- Fixed packages use price_minor. Variable packages use starting_price_minor.
-- Optional extras are stored as JSON objects and must include an ID, label,
-- amount_minor, and currency_code.

ALTER TABLE public.travel_packages
  ADD COLUMN IF NOT EXISTS pricing_type TEXT NOT NULL DEFAULT 'fixed'
    CHECK (pricing_type IN ('fixed', 'starting')),
  ADD COLUMN IF NOT EXISTS price_basis TEXT NOT NULL DEFAULT 'per_person'
    CHECK (price_basis IN ('per_person', 'per_couple', 'per_group', 'per_booking')),
  ADD COLUMN IF NOT EXISTS starting_price_minor BIGINT
    CHECK (starting_price_minor IS NULL OR starting_price_minor >= 0),
  ADD COLUMN IF NOT EXISTS optional_extras JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS pricing_conditions TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS inclusions TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS exclusions TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS seasonal_pricing JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.travel_packages
  DROP CONSTRAINT IF EXISTS travel_packages_starting_price_check,
  ADD CONSTRAINT travel_packages_starting_price_check
    CHECK (
      (pricing_type = 'fixed' AND starting_price_minor IS NULL)
      OR
      (pricing_type = 'starting' AND starting_price_minor IS NOT NULL AND starting_price_minor >= 0)
    );

COMMENT ON COLUMN public.travel_packages.pricing_type IS 'fixed means price_minor is exact; starting means starting_price_minor is a minimum quote.';
COMMENT ON COLUMN public.travel_packages.optional_extras IS 'Server-validated extras array: [{id,name,price_minor,currency_code}]';
COMMENT ON COLUMN public.travel_packages.seasonal_pricing IS 'Optional date/group season rules managed by operators and admins.';
