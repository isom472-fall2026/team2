-- Apply after #72; schema.sql holds the same definition for fresh databases.

BEGIN;

DROP POLICY IF EXISTS "Anyone can read incoming feedback" ON public.feedback;

CREATE POLICY "Authors and KU coordinators can read legacy inbound feedback"
ON public.feedback FOR SELECT TO authenticated
USING (
    iapplicationid IS NOT NULL
    AND ((SELECT public.is_ku_coordinator()) OR public.is_feedback_author(iapplicationid, NULL))
);

-- Existing comments have no rating to migrate. Keep them readable, and send new
-- inbound submissions through the eligibility and uniqueness checks below.
ALTER POLICY "Application authors can create feedback" ON public.feedback
WITH CHECK (oapplicationid IS NOT NULL AND public.is_feedback_author(iapplicationid, oapplicationid));

ALTER POLICY "Application authors can update feedback" ON public.feedback
USING (oapplicationid IS NOT NULL AND public.is_feedback_author(iapplicationid, oapplicationid))
WITH CHECK (oapplicationid IS NOT NULL AND public.is_feedback_author(iapplicationid, oapplicationid));

CREATE TABLE public.inbound_feedback (
    application_id INT PRIMARY KEY REFERENCES public.inboundapplication(application_id) ON DELETE CASCADE,
    rating NUMERIC NOT NULL CHECK (rating IN (1, 2, 3, 4, 5)),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.inbound_feedback ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.inbound_feedback FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.inbound_feedback TO authenticated;
GRANT INSERT (application_id, rating, comment) ON public.inbound_feedback TO authenticated;

CREATE POLICY "Authors and KU coordinators can read inbound feedback"
ON public.inbound_feedback FOR SELECT TO authenticated
USING ((SELECT public.is_ku_coordinator()) OR public.is_feedback_author(application_id, NULL));

CREATE POLICY "Maintenance blocks inbound feedback reads"
ON public.inbound_feedback AS RESTRICTIVE FOR SELECT TO authenticated
USING ((SELECT public.get_maintenance_mode()) IS FALSE);

CREATE POLICY "Returning incoming students can submit feedback"
ON public.inbound_feedback FOR INSERT TO authenticated
WITH CHECK (
    public.is_feedback_author(application_id, NULL)
    AND public.testing_change_allowed('inboundapplication', application_id::TEXT)
    AND EXISTS (
        SELECT 1
        FROM public.inboundapplication AS application
        JOIN public.exchange_cycle AS cycle ON cycle.id = application.semester_applied_for
        WHERE application.application_id = inbound_feedback.application_id
          AND application.application_status = 'Approved'
          AND cycle.cycle_end < now()
    )
    AND NOT EXISTS (
        SELECT 1 FROM public.feedback AS legacy
        WHERE legacy.iapplicationid = inbound_feedback.application_id
    )
);

CREATE VIEW public.inbound_feedback_history WITH (security_invoker = TRUE) AS
SELECT entry.application_id, entry.rating, entry.comment, entry.created_at, entry.legacy_id,
       university.name AS home_university, cycle.semester, cycle.academic_year
FROM (
    SELECT application_id, rating, comment, created_at, NULL::INT AS legacy_id
    FROM public.inbound_feedback
    UNION ALL
    SELECT iapplicationid, NULL::NUMERIC, details, created_at AT TIME ZONE 'UTC', id
    FROM public.feedback
    WHERE iapplicationid IS NOT NULL
) AS entry
LEFT JOIN public.inboundapplication AS application ON application.application_id = entry.application_id
LEFT JOIN public.partneruniversity AS university ON university.university_id = application.university_id
LEFT JOIN public.exchange_cycle AS cycle ON cycle.id = application.semester_applied_for;

REVOKE ALL ON public.inbound_feedback_history FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.inbound_feedback_history TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
