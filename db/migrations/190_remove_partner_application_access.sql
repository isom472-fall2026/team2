-- #190, stage 2: apply after the portal using public.get_partner_nominee_progress is deployed.
BEGIN;

SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
    IF to_regprocedure('public.get_partner_nominee_progress(bigint[])') IS NULL THEN
        RAISE EXCEPTION 'Apply the nominee progress function migration first';
    END IF;
END;
$$;

DROP POLICY IF EXISTS "Partner coordinators can read applications for own nominations" ON public.inboundapplication;

COMMIT;
