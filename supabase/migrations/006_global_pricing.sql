-- Reuse each existing offering table for authoritative pricing.
-- These columns support starting/fixed prices across experiences, stays, and transport.

ALTER TABLE public.experiences
  ADD COLUMN IF NOT EXISTS starting_price_minor BIGINT CHECK (starting_price_minor IS NULL OR starting_price_minor >= 0),
  ADD COLUMN IF NOT EXISTS pricing_type TEXT NOT NULL DEFAULT 'fixed' CHECK (pricing_type IN ('fixed', 'starting')),
  ADD COLUMN IF NOT EXISTS price_basis TEXT NOT NULL DEFAULT 'per_person' CHECK (price_basis IN ('per_person', 'per_couple', 'per_group', 'per_booking', 'per_activity')),
  ADD COLUMN IF NOT EXISTS optional_extras JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS pricing_conditions TEXT NOT NULL DEFAULT '';

ALTER TABLE public.accommodation
  ADD COLUMN IF NOT EXISTS starting_rate_minor BIGINT CHECK (starting_rate_minor IS NULL OR starting_rate_minor >= 0),
  ADD COLUMN IF NOT EXISTS pricing_type TEXT NOT NULL DEFAULT 'fixed' CHECK (pricing_type IN ('fixed', 'starting')),
  ADD COLUMN IF NOT EXISTS rate_basis TEXT NOT NULL DEFAULT 'per_night' CHECK (rate_basis IN ('per_night', 'per_room', 'per_couple')),
  ADD COLUMN IF NOT EXISTS optional_extras JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS pricing_conditions TEXT NOT NULL DEFAULT '';

ALTER TABLE public.transport_services
  ADD COLUMN IF NOT EXISTS starting_price_minor BIGINT CHECK (starting_price_minor IS NULL OR starting_price_minor >= 0),
  ADD COLUMN IF NOT EXISTS pricing_type TEXT NOT NULL DEFAULT 'fixed' CHECK (pricing_type IN ('fixed', 'starting')),
  ADD COLUMN IF NOT EXISTS price_basis TEXT NOT NULL DEFAULT 'per_vehicle' CHECK (price_basis IN ('per_vehicle', 'per_trip', 'per_person', 'per_booking')),
  ADD COLUMN IF NOT EXISTS optional_extras JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS pricing_conditions TEXT NOT NULL DEFAULT '';
