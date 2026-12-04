-- #190, stage 1: restore the two update policies and prepare status-only nominee progress.
-- Apply this before deploying the portal that calls get_partner_nominee_progress.
BEGIN;

SET LOCAL lock_timeout = '5s';

-- Asked by the coordinator update policy below. Reading partneruniversity there directly would
-- run its policies, one of which reads coordinator again, and Postgres refuses every coordinator
-- update as infinite recursion.
CREATE OR REPLACE FUNCTION public.is_retired_university(requested_university_id INT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.partneruniversity
        WHERE university_id = requested_university_id
          AND deleted_at IS NOT NULL
    );
$$;

REVOKE ALL ON FUNCTION public.is_retired_university(INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_retired_university(INT) TO authenticated;

DROP POLICY IF EXISTS "KU coordinators can update coordinator profiles" ON public.coordinator;

CREATE POLICY "KU coordinators can update coordinator profiles"
ON public.coordinator
FOR UPDATE
TO authenticated
USING ((SELECT public.is_ku_coordinator()))
WITH CHECK (
    (SELECT public.is_ku_coordinator())
    AND NOT (email_accepted IS TRUE AND public.is_retired_university(university))
);

DROP FUNCTION IF EXISTS public.can_update_coordinator(INT, BOOLEAN, INT);

DROP POLICY IF EXISTS "KU students can update their outbound applications" ON public.outboundapplication;

CREATE POLICY "KU students can update their outbound applications"
ON public.outboundapplication
FOR UPDATE
TO authenticated
USING (
    tos IS FALSE
    AND application_status = 'Draft'
    AND EXISTS (
        SELECT 1
        FROM public.kustudentauth AS student
        WHERE student.user_id = (SELECT auth.uid())
          AND student.student_id = outboundapplication.student_id
    )
)
WITH CHECK (
    (
        (application_status = 'Draft' AND tos IS FALSE)
        OR (application_status = 'Submitted' AND tos IS TRUE)
    )
    AND EXISTS (
        SELECT 1
        FROM public.kustudentauth AS student
        WHERE student.user_id = (SELECT auth.uid())
          AND student.student_id = outboundapplication.student_id
    )
        AND EXISTS (
                SELECT 1
                FROM public.exchange_cycle AS cycle
                WHERE cycle.id = outboundapplication.semester_applied_for
                    AND cycle.application_c >= now()
        )
);

-- Partner progress needs the current status of each nominee, including drafts, without exposing the application row.
CREATE OR REPLACE FUNCTION public.get_partner_nominee_progress(requested_nomination_ids BIGINT[])
RETURNS TABLE (nomination_id BIGINT, application_status TEXT, approval_type TEXT)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT nomination.id, current_application.application_status::TEXT, current_application.approval_type::TEXT
    FROM public.studentnominations AS nomination
    JOIN public.coordinator AS coordinator ON coordinator.coordinator_id = nomination.coordinator_id
    JOIN public.partneruniversity AS university ON university.university_id = coordinator.university
    CROSS JOIN LATERAL (
        SELECT application.application_status, application.approval_type
        FROM public.inboundapplication AS application
        WHERE application.nomination_id = nomination.id
          AND application.application_status <> 'Modified'
        -- A rejected application can be replaced by a new draft for the same nomination.
        ORDER BY (application.application_status = 'Rejected'), application.created_at DESC, application.application_id DESC
        LIMIT 1
    ) AS current_application
    WHERE nomination.id = ANY(requested_nomination_ids)
      AND coordinator.user_id = (SELECT auth.uid())
      AND coordinator.email_accepted IS TRUE
      AND coordinator.university <> 4
      AND university.deleted_at IS NULL
      AND (SELECT public.get_maintenance_mode()) IS FALSE;
$$;

REVOKE ALL ON FUNCTION public.get_partner_nominee_progress(BIGINT[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_partner_nominee_progress(BIGINT[]) TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
