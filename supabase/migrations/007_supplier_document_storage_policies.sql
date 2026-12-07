-- Private supplier document Storage policies.
-- Prepared only; do not execute until migration approval is granted.

DROP POLICY IF EXISTS "supplier_documents_owner_insert" ON storage.objects;
CREATE POLICY "supplier_documents_owner_insert"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'supplier-documents'
  AND EXISTS (
    SELECT 1
    FROM public.suppliers s
    WHERE s.id::text = (storage.foldername(name))[1]
      AND s.owner_user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "supplier_documents_owner_select" ON storage.objects;
CREATE POLICY "supplier_documents_owner_select"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'supplier-documents'
  AND (
    EXISTS (
      SELECT 1
      FROM public.suppliers s
      WHERE s.id::text = (storage.foldername(name))[1]
        AND s.owner_user_id = auth.uid()
    )
    OR public.has_role(ARRAY['admin', 'super_admin', 'operations'])
  )
);

DROP POLICY IF EXISTS "supplier_documents_privileged_update" ON storage.objects;
CREATE POLICY "supplier_documents_privileged_update"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'supplier-documents'
  AND (
    EXISTS (
      SELECT 1
      FROM public.suppliers s
      WHERE s.id::text = (storage.foldername(name))[1]
        AND s.owner_user_id = auth.uid()
    )
    OR public.has_role(ARRAY['admin', 'super_admin', 'operations'])
  )
)
WITH CHECK (
  bucket_id = 'supplier-documents'
  AND (
    EXISTS (
      SELECT 1
      FROM public.suppliers s
      WHERE s.id::text = (storage.foldername(name))[1]
        AND s.owner_user_id = auth.uid()
    )
    OR public.has_role(ARRAY['admin', 'super_admin', 'operations'])
  )
);

DROP POLICY IF EXISTS "supplier_documents_privileged_delete" ON storage.objects;
CREATE POLICY "supplier_documents_privileged_delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'supplier-documents'
  AND public.has_role(ARRAY['admin', 'super_admin', 'operations'])
);
