-- ============================================================================
-- TRANSEND TOURS (PRIVATE) LIMITED
-- Migration 009: API-role table privileges for the public schema
-- ----------------------------------------------------------------------------
-- Migrations 001-008 created the tables but relied on the project's default
-- table privileges to expose them to the Supabase API roles. On this project
-- the `postgres` role's ALTER DEFAULT PRIVILEGES only grant `Dxtm`
-- (TRUNCATE/REFERENCES/TRIGGER/MAINTAIN) to anon/authenticated/service_role,
-- so NO DML (SELECT/INSERT/UPDATE/DELETE) was ever granted. PostgREST
-- (used by the server's service_role client and the browser client) then fails
-- with `42501: permission denied for table ...`.
--
-- This migration grants the conventional Supabase API-role privileges while
-- leaving Row Level Security ENABLED and unchanged (row-level control is still
-- enforced entirely by the existing RLS policies). It is additive and
-- idempotent and edits no data.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- anon: read-only. RLS policies restrict anon to published public rows.
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- authenticated: full DML, governed by the existing RLS policies.
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;

-- service_role: full DML for trusted server-side operations (RLS bypassed by design).
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;

-- Sequences (defensive; current schema uses gen_random_uuid()).
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;

-- Keep future objects consistent when created by the migration role.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT SELECT ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO anon, authenticated, service_role;

-- Ask PostgREST to reload its schema cache so the new privileges take effect.
NOTIFY pgrst, 'reload schema';
