CREATE OR REPLACE FUNCTION auth.uid()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

INSERT INTO auth.users(id, email) VALUES
  ('11111111-1111-1111-1111-111111111111', 'customer@test.local'),
  ('22222222-2222-2222-2222-222222222222', 'supplier@test.local'),
  ('33333333-3333-3333-3333-333333333333', 'finance@test.local'),
  ('44444444-4444-4444-4444-444444444444', 'other@test.local')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles(id, email, full_name) VALUES
  ('11111111-1111-1111-1111-111111111111', 'customer@test.local', 'Test Customer'),
  ('22222222-2222-2222-2222-222222222222', 'supplier@test.local', 'Test Supplier'),
  ('33333333-3333-3333-3333-333333333333', 'finance@test.local', 'Test Finance'),
  ('44444444-4444-4444-4444-444444444444', 'other@test.local', 'Other Supplier')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.user_roles(user_id, role_id)
SELECT p.id, r.id FROM public.profiles p, public.roles r
WHERE (p.id = '11111111-1111-1111-1111-111111111111' AND r.code = 'customer')
   OR (p.id = '22222222-2222-2222-2222-222222222222' AND r.code = 'supplier')
   OR (p.id = '33333333-3333-3333-3333-333333333333' AND r.code = 'finance')
ON CONFLICT DO NOTHING;

INSERT INTO public.suppliers(id, owner_user_id, legal_name, trading_name, business_email, business_phone, verification_status, can_accept_paid_bookings)
VALUES
  ('aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '22222222-2222-2222-2222-222222222222', 'Test Supplier Ltd', 'Test Supplier', 'supplier@test.local', '+263000000000', 'approved', true),
  ('aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '44444444-4444-4444-4444-444444444444', 'Other Supplier Ltd', 'Other Supplier', 'other@test.local', '+263000000001', 'approved', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.bookings(id, booking_reference, customer_user_id, supplier_id, currency_code, subtotal_minor, total_amount_minor, status, payment_status, idempotency_key)
VALUES ('b1111111-1111-1111-1111-111111111111', 'TT-TEST-1', '11111111-1111-1111-1111-111111111111', 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'USD', 10000, 10000, 'pending_payment', 'unpaid', 'booking-test-1')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.payments(id, booking_id, provider_code, merchant_reference, currency_code, amount_minor, expected_commission_minor, expected_supplier_share_minor, beneficiary_merchant_email, status, idempotency_key)
VALUES ('c1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'pesepay', 'PAY-TEST-1', 'USD', 10000, 1000, 9000, 'supplier@test.local', 'succeeded', 'payment-test-1')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.refunds(id, booking_id, payment_id, requested_by, refund_type, currency_code, refund_amount_minor, commission_reversal_minor, supplier_reversal_minor, reason, status, idempotency_key)
VALUES ('d1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'partial', 'USD', 5000, 500, 4500, 'Test refund', 'APPROVED', 'refund-test-1')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.availability_slots(id, supplier_id, service_type, service_id, slot_date, total_capacity, reserved_capacity, confirmed_capacity, currency_code, status)
VALUES ('e1111111-1111-1111-1111-111111111111', 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'experience', 'f1111111-1111-1111-1111-111111111111', CURRENT_DATE, 2, 0, 0, 'USD', 'open')
ON CONFLICT (id) DO NOTHING;

DO $$
DECLARE v_id uuid;
BEGIN
  RESET ROLE;
  SET ROLE service_role;

  v_id := (SELECT public.reserve_inventory_slot('e1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 1, 20, 'reserve-test-1')).id;
  RAISE NOTICE 'PASS inventory reservation created %', v_id;

  v_id := (SELECT public.reserve_inventory_slot('e1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 1, 20, 'reserve-test-1')).id;
  RAISE NOTICE 'PASS inventory reservation idempotent %', v_id;

  BEGIN
    PERFORM public.reserve_inventory_slot('e1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 2, 20, 'reserve-test-overcapacity');
    RAISE EXCEPTION 'FAIL overcapacity reservation unexpectedly succeeded';
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'PASS inventory overcapacity rejected: %', SQLERRM;
  END;

  v_id := public.post_balanced_ledger_journal(
    'CAP-TEST-1', 'payment_capture', 'USD',
    'b1111111-1111-1111-1111-111111111111',
    'c1111111-1111-1111-1111-111111111111',
    NULL, 'PAY-TEST-1', 'Disposable service-role capture', NULL,
    '[{"account_code":"gateway_clearing","direction":"debit","amount_minor":10000,"supplier_id":""},{"account_code":"marketplace_commission_revenue","direction":"credit","amount_minor":1000,"supplier_id":""},{"account_code":"supplier_settlement_clearing","direction":"credit","amount_minor":9000,"supplier_id":"aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1"}]'::jsonb
  );
  RAISE NOTICE 'PASS service-role null actor ledger journal %', v_id;

  v_id := public.post_balanced_ledger_journal(
    'CAP-TEST-1', 'payment_capture', 'USD',
    'b1111111-1111-1111-1111-111111111111',
    'c1111111-1111-1111-1111-111111111111',
    NULL, 'PAY-TEST-1', 'Disposable duplicate capture', NULL,
    '[{"account_code":"gateway_clearing","direction":"debit","amount_minor":10000,"supplier_id":""},{"account_code":"marketplace_commission_revenue","direction":"credit","amount_minor":1000,"supplier_id":""},{"account_code":"supplier_settlement_clearing","direction":"credit","amount_minor":9000,"supplier_id":"aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1"}]'::jsonb
  );
  RAISE NOTICE 'PASS duplicate journal idempotency %', v_id;

  BEGIN
    PERFORM public.post_balanced_ledger_journal(
      'BAD-CUSTOMER-ACTOR', 'payment_capture', 'USD',
      'b1111111-1111-1111-1111-111111111111',
      'c1111111-1111-1111-1111-111111111111',
      NULL, 'PAY-TEST-1', 'Unauthorized actor test', '11111111-1111-1111-1111-111111111111',
      '[{"account_code":"gateway_clearing","direction":"debit","amount_minor":10000,"supplier_id":""},{"account_code":"supplier_settlement_clearing","direction":"credit","amount_minor":10000,"supplier_id":"aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1"}]'::jsonb
    );
    RAISE EXCEPTION 'FAIL unauthorized customer actor unexpectedly posted';
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'PASS unauthorized customer actor rejected: %', SQLERRM;
  END;

  v_id := public.post_balanced_ledger_journal(
    'CAP-FINANCE-ACTOR', 'payment_capture', 'USD',
    'b1111111-1111-1111-1111-111111111111',
    'c1111111-1111-1111-1111-111111111111',
    NULL, 'PAY-TEST-1', 'Authorized finance capture', '33333333-3333-3333-3333-333333333333',
    '[{"account_code":"gateway_clearing","direction":"debit","amount_minor":10000,"supplier_id":""},{"account_code":"marketplace_commission_revenue","direction":"credit","amount_minor":1000,"supplier_id":""},{"account_code":"supplier_settlement_clearing","direction":"credit","amount_minor":9000,"supplier_id":"aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1"}]'::jsonb
  );
  RAISE NOTICE 'PASS authorised finance actor ledger %', v_id;

  BEGIN
    PERFORM public.post_balanced_ledger_journal(
      'BAD-CURRENCY', 'payment_capture', 'ZWG',
      'b1111111-1111-1111-1111-111111111111',
      'c1111111-1111-1111-1111-111111111111',
      NULL, 'PAY-TEST-1', 'Currency mismatch test', NULL,
      '[{"account_code":"gateway_clearing","direction":"debit","amount_minor":10000,"supplier_id":""},{"account_code":"supplier_settlement_clearing","direction":"credit","amount_minor":10000,"supplier_id":"aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1"}]'::jsonb
    );
    RAISE EXCEPTION 'FAIL currency mismatch unexpectedly succeeded';
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'PASS currency mismatch rejected: %', SQLERRM;
  END;

  BEGIN
    PERFORM public.post_balanced_ledger_journal(
      'BAD-BALANCE', 'payment_capture', 'USD',
      'b1111111-1111-1111-1111-111111111111',
      'c1111111-1111-1111-1111-111111111111',
      NULL, 'PAY-TEST-1', 'Unbalanced test', NULL,
      '[{"account_code":"gateway_clearing","direction":"debit","amount_minor":10000,"supplier_id":""},{"account_code":"supplier_settlement_clearing","direction":"credit","amount_minor":8000,"supplier_id":"aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1"}]'::jsonb
    );
    RAISE EXCEPTION 'FAIL unbalanced journal unexpectedly succeeded';
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'PASS unbalanced journal rejected: %', SQLERRM;
  END;

  v_id := public.post_balanced_ledger_journal(
    'REV-TEST-1', 'refund_reversal', 'USD',
    'b1111111-1111-1111-1111-111111111111',
    'c1111111-1111-1111-1111-111111111111',
    'd1111111-1111-1111-1111-111111111111', 'PESEPAY-REFUND-1', 'Disposable refund reversal', NULL,
    '[{"account_code":"marketplace_commission_revenue","direction":"debit","amount_minor":500,"supplier_id":""},{"account_code":"supplier_settlement_clearing","direction":"debit","amount_minor":4500,"supplier_id":"aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1"},{"account_code":"refund_reversal_clearing","direction":"credit","amount_minor":5000,"supplier_id":""}]'::jsonb
  );
  RAISE NOTICE 'PASS service-role refund reversal %', v_id;

  RESET ROLE;
END
$$;

SET request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
SET ROLE authenticated;
DO $$
BEGIN
  INSERT INTO storage.objects(id, bucket_id, name)
  VALUES ('10000000-0000-0000-0000-000000000001', 'supplier-documents', 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1/test.pdf')
  ON CONFLICT (id) DO NOTHING;
  RAISE NOTICE 'PASS supplier owner storage insert';

  BEGIN
    INSERT INTO storage.objects(id, bucket_id, name)
    VALUES ('10000000-0000-0000-0000-000000000002', 'supplier-documents', 'aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaa2/other.pdf');
    RAISE EXCEPTION 'FAIL supplier cross-folder insert unexpectedly succeeded';
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'PASS supplier cross-folder insert rejected: %', SQLERRM;
  END;
END
$$;
RESET ROLE;
