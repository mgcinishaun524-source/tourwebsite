-- Production security hardening for RPC execution and public package access.
-- Reasserts least privilege without recreating tables or records.

REVOKE ALL ON FUNCTION public.reserve_inventory_slot(UUID, UUID, INTEGER, INTEGER, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.expire_stale_reservations() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.post_balanced_ledger_journal(TEXT, TEXT, CHAR(3), UUID, UUID, UUID, TEXT, TEXT, UUID, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_inventory_slot(UUID, UUID, INTEGER, INTEGER, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.expire_stale_reservations() TO service_role;
GRANT EXECUTE ON FUNCTION public.post_balanced_ledger_journal(TEXT, TEXT, CHAR(3), UUID, UUID, UUID, TEXT, TEXT, UUID, JSONB) TO service_role;

REVOKE ALL ON FUNCTION public.has_role(TEXT[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(TEXT[]) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.is_supplier_owner(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_supplier_owner(UUID) TO authenticated, service_role;

DROP POLICY IF EXISTS "packages_read" ON public.travel_packages;
CREATE POLICY "packages_read" ON public.travel_packages FOR SELECT
  USING (
    publication_status = 'published'
    OR public.is_supplier_owner(supplier_id)
    OR public.has_role(ARRAY['admin', 'super_admin', 'content_manager', 'operations'])
  );

DROP POLICY IF EXISTS "operator_profiles_public_read" ON public.operator_profiles;
CREATE POLICY "operator_profiles_public_read" ON public.operator_profiles FOR SELECT
  USING (
    (
      directory_status = 'published'
      AND EXISTS (
        SELECT 1
        FROM public.suppliers s
        WHERE s.id = supplier_id
          AND s.verification_status = 'approved'
          AND s.can_accept_paid_bookings = TRUE
      )
    )
    OR public.is_supplier_owner(supplier_id)
    OR public.has_role(ARRAY['admin', 'super_admin', 'operations', 'content_manager'])
  );
