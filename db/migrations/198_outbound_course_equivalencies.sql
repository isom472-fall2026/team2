BEGIN;

-- All versions share one set of proposed equivalencies through the original application.
CREATE TABLE public.outbound_course_equivalencies (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    application_id BIGINT NOT NULL REFERENCES public.outboundapplication(application_id) ON DELETE CASCADE,
    host_course_code VARCHAR(30) NOT NULL CHECK (host_course_code ~ '[^[:space:]]'),
    host_course_title VARCHAR(255) NOT NULL CHECK (host_course_title ~ '[^[:space:]]'),
    host_credits NUMERIC NOT NULL CHECK (host_credits > 0 AND host_credits < 'Infinity'::NUMERIC),
    subject_code CHAR(7) NOT NULL REFERENCES public.subjects(course_code) ON DELETE RESTRICT
);

CREATE INDEX outbound_course_equivalencies_application_idx
    ON public.outbound_course_equivalencies (application_id, id);

ALTER TABLE public.outbound_course_equivalencies ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.outbound_course_equivalencies FROM PUBLIC, anon, authenticated;
GRANT SELECT, DELETE ON public.outbound_course_equivalencies TO authenticated;
GRANT INSERT (application_id, host_course_code, host_course_title, host_credits, subject_code),
      UPDATE (host_course_code, host_course_title, host_credits, subject_code)
    ON public.outbound_course_equivalencies TO authenticated;

CREATE POLICY "Students and KU coordinators can read equivalencies"
ON public.outbound_course_equivalencies FOR SELECT TO authenticated
USING ((SELECT public.is_ku_coordinator()) OR EXISTS (
    SELECT 1
    FROM public.outboundapplication AS application
    JOIN public.kustudentauth AS student ON student.student_id = application.student_id
    WHERE application.application_id = outbound_course_equivalencies.application_id
      AND student.user_id = (SELECT auth.uid())
));

CREATE POLICY "Maintenance blocks equivalency reads"
ON public.outbound_course_equivalencies AS RESTRICTIVE FOR SELECT TO authenticated
USING ((SELECT public.get_maintenance_mode()) IS FALSE);

CREATE POLICY "Students can manage their submitted application equivalencies"
ON public.outbound_course_equivalencies FOR ALL TO authenticated
USING (
    public.testing_change_allowed('outboundapplication', application_id::TEXT)
    AND EXISTS (
        SELECT 1
        FROM public.outboundapplication AS application
        JOIN public.kustudentauth AS student ON student.student_id = application.student_id
        WHERE application.application_id = outbound_course_equivalencies.application_id
          AND application.original_application_id IS NULL
          AND application.application_status <> 'Draft'
          AND application.tos IS TRUE
          AND application.submitted_at IS NOT NULL
          AND student.user_id = (SELECT auth.uid())
    )
);

NOTIFY pgrst, 'reload schema';

COMMIT;
