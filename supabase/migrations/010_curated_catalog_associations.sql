-- 010_curated_catalog_associations.sql
--
-- PURPOSE
--   Establish a durable, database-enforced relationship between the curated
--   editorial catalogue (stable keys defined in src/data/siteData.ts) and the
--   live supplier listings that provide pricing for them.
--
--   Before this migration the public site matched database rows to curated
--   cards by comparing the auto-generated supplier `slug` (name-<6hex>) with the
--   curated slug. That can never match, so supplier prices never surfaced.
--
-- DESIGN
--   * public.catalog_entries is the canonical registry of curated entries.
--     Each row carries (category, curated_key) which mirrors the stable slug
--     (or transport `id`) in siteData.ts. `curated_key` is the ONLY contract the
--     frontend needs.
--   * Each of the four listing tables gains a nullable `catalog_entry_id` FK.
--     A listing explicitly associates itself with one curated entry.
--   * Partial unique indexes enforce EXCLUSIVITY: a curated catalogue entry may
--     be claimed by at most one listing per category table. A second supplier
--     (or the same supplier) cannot claim an already-claimed entry.
--   * Unassociated listings keep catalog_entry_id = NULL and therefore never
--     overlay a curated card (no misleading duplicates).
--
-- SAFETY
--   * Additive & idempotent. Does NOT alter migrations 001-009.
--   * No existing row is modified; all new columns are nullable.
--   * Does not change RLS of the listing tables, does not weaken any policy,
--     and does not enable live payments.
--   * The seed inserts only curated catalogue METADATA (keys + display names).
--     It inserts no listings, no suppliers and no prices.

BEGIN;

-- 1. Canonical registry of curated catalogue entries -------------------------
CREATE TABLE IF NOT EXISTS public.catalog_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (category IN ('experience', 'accommodation', 'package', 'transport')),
  curated_key TEXT NOT NULL,
  display_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT catalog_entries_category_key_unique UNIQUE (category, curated_key)
);

COMMENT ON TABLE public.catalog_entries IS
  'Canonical registry of curated editorial catalogue entries. curated_key mirrors the stable slug (or transport id) in src/data/siteData.ts.';

-- 2. Association columns on each listing table (additive, nullable) ----------
ALTER TABLE public.experiences
  ADD COLUMN IF NOT EXISTS catalog_entry_id UUID REFERENCES public.catalog_entries(id) ON DELETE SET NULL;
ALTER TABLE public.accommodation
  ADD COLUMN IF NOT EXISTS catalog_entry_id UUID REFERENCES public.catalog_entries(id) ON DELETE SET NULL;
ALTER TABLE public.transport_services
  ADD COLUMN IF NOT EXISTS catalog_entry_id UUID REFERENCES public.catalog_entries(id) ON DELETE SET NULL;
ALTER TABLE public.travel_packages
  ADD COLUMN IF NOT EXISTS catalog_entry_id UUID REFERENCES public.catalog_entries(id) ON DELETE SET NULL;

-- 3. Exclusivity: at most one listing may claim a given curated entry --------
CREATE UNIQUE INDEX IF NOT EXISTS experiences_catalog_entry_claim_unique
  ON public.experiences (catalog_entry_id) WHERE catalog_entry_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS accommodation_catalog_entry_claim_unique
  ON public.accommodation (catalog_entry_id) WHERE catalog_entry_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS transport_services_catalog_entry_claim_unique
  ON public.transport_services (catalog_entry_id) WHERE catalog_entry_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS travel_packages_catalog_entry_claim_unique
  ON public.travel_packages (catalog_entry_id) WHERE catalog_entry_id IS NOT NULL;

-- 4. Row Level Security: non-sensitive reference data -------------------------
-- Read is public (keys + display names only, never supplier data). Writes are
-- intentionally left to the service role / migrations.
ALTER TABLE public.catalog_entries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS catalog_entries_read ON public.catalog_entries;
CREATE POLICY catalog_entries_read ON public.catalog_entries
  FOR SELECT
  USING (true);

-- 5. API role privileges (mirrors migration 009) -----------------------------
GRANT SELECT ON public.catalog_entries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.catalog_entries TO authenticated, service_role;

-- 6. Seed curated entries (idempotent) ---------------------------------------
INSERT INTO public.catalog_entries (category, curated_key, display_name) VALUES
  -- Experiences
  ('experience', 'flight-of-angels-helicopter-expedition', 'Flight of Angels Aerial Panorama'),
  ('experience', 'upper-zambezi-sunset-voyage', 'Upper Zambezi Sunset River Voyage'),
  ('experience', 'zambezi-national-park-private-safari', 'Zambezi National Park Private Game Drive'),
  ('experience', 'batoka-gorge-white-water-expedition', 'Batoka Gorge White-Water Expedition'),
  ('experience', 'guided-rainforest-falls-walk', 'Private Guided Falls & Rainforest Walk'),
  ('experience', 'zimbabwean-heritage-village-encounter', 'Local Heritage & Craft Courtyard Visit'),
  ('experience', 'livingstone-island-rim-discovery', 'Livingstone Island & Rim Exploration'),
  -- Packages
  ('package', 'zambezi-sanctuary-signature', 'The Zambezi Sanctuary Signature'),
  ('package', 'thunder-and-wilderness-adventure', 'Thunder & Wilderness Expedition'),
  ('package', 'falls-and-savannah-family-journey', 'Falls & Savannah Family Journey'),
  ('package', 'grand-zambezi-safari-circuit', 'Grand Zambezi & Wilderness Safari'),
  ('package', 'bespoke-private-itinerary', 'Bespoke Private Horizon Itinerary'),
  -- Accommodation
  ('accommodation', 'zambezi-riverfront-sanctuary-lodge', 'Riverfront Timber Sanctuary'),
  ('accommodation', 'mahogany-canopy-tented-camp', 'Mahogany Canopy Tented Suites'),
  ('accommodation', 'falls-heritage-grand-hotel', 'The Cataract Heritage Residence'),
  ('accommodation', 'batoka-cliffside-boutique-retreat', 'Batoka Ridge Boutique Retreat'),
  ('accommodation', 'zambezi-palm-island-resort', 'Zambezi Palm Resort Sanctuary'),
  -- Transport
  ('transport', 'airport-transfers', 'Airport Meet & Greet Transfers'),
  ('transport', 'private-transfers', 'Private Point-to-Point Transfers'),
  ('transport', 'shuttle-services', 'Scheduled Lodge & Town Shuttles'),
  ('transport', 'chauffeur-services', 'Dedicated Chauffeur & Guide Disposal'),
  ('transport', 'vehicle-rentals', 'Curated Vehicle Rental Coordination')
ON CONFLICT (category, curated_key) DO UPDATE SET display_name = EXCLUDED.display_name;

NOTIFY pgrst, 'reload schema';

COMMIT;
