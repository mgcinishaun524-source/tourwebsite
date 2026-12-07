-- 011_correct_company_name.sql
--
-- PURPOSE
--   Correct the company/brand name from "Transend" to "Transcend" in values that
--   were persisted by earlier migrations (001 and 003). Those migrations are
--   already applied to production and are intentionally NOT rewritten, so this
--   migration updates the stored data and the column default in place.
--
-- SCOPE
--   * supplier_agreements.legal_entity_name  (DEFAULT + any recorded rows)
--   * ledger_accounts.name                   (seeded commission revenue account)
--   * experience_categories.description      (helicopter-flights copy)
--
-- SAFETY
--   * Data-only + one column default. No schema objects are added or dropped.
--   * Idempotent: every statement targets only the old value, so re-running is a
--     no-op. Does not touch RLS, permissions, payments or any listing/price row.

BEGIN;

-- 1. Default legal entity name used for new supplier agreements
ALTER TABLE public.supplier_agreements
  ALTER COLUMN legal_entity_name SET DEFAULT 'TRANSCEND TOURS (PRIVATE) LIMITED';

-- 2. Correct any agreements already recorded with the previous spelling
UPDATE public.supplier_agreements
  SET legal_entity_name = 'TRANSCEND TOURS (PRIVATE) LIMITED'
  WHERE legal_entity_name = 'TRANSEND TOURS (PRIVATE) LIMITED';

-- 3. Ledger account display name (both currencies share the same label)
UPDATE public.ledger_accounts
  SET name = 'Transcend Tours Commission Revenue'
  WHERE name = 'Transend Tours Commission Revenue';

-- 4. Experience category copy
UPDATE public.experience_categories
  SET description = 'Aerial circuits above Transcend Tours and Batoka Gorge'
  WHERE slug = 'helicopter-flights'
    AND description = 'Aerial circuits above Transend Tours and Batoka Gorge';

COMMIT;
