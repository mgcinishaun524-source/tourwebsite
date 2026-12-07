\set ON_ERROR_STOP off
CREATE TABLE IF NOT EXISTS public.race_barrier (ready boolean PRIMARY KEY);

DO $$
BEGIN
  WHILE NOT EXISTS (SELECT 1 FROM public.race_barrier WHERE ready = true) LOOP
    PERFORM pg_sleep(0.02);
  END LOOP;
END
$$;

SET ROLE service_role;
BEGIN;
SELECT id
FROM public.reserve_inventory_slot(
  'f3333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  1,
  20,
  :'race_key'
);
SELECT pg_sleep(2);
COMMIT;
RESET ROLE;
