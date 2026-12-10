BEGIN;

-- The directory hides retired universities. For an older application the form
-- still needs its host's name, without opening the rest of the retired record.
CREATE OR REPLACE FUNCTION public.get_course_equivalency_host(requested_application_id BIGINT)
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT university.name::TEXT
    FROM public.outboundapplication AS application
    JOIN public.partneruniversity AS university ON university.university_id = application.university_id
    WHERE application.application_id = requested_application_id
      AND application.tos IS TRUE
      AND application.submitted_at IS NOT NULL
      AND application.application_status <> 'Draft'
      AND (SELECT public.get_maintenance_mode()) IS FALSE
      AND (
          (SELECT public.is_ku_coordinator())
          OR EXISTS (
              SELECT 1 FROM public.kustudentauth AS student
              WHERE student.student_id = application.student_id AND student.user_id = (SELECT auth.uid())
          )
      );
$$;

REVOKE ALL ON FUNCTION public.get_course_equivalency_host(BIGINT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_course_equivalency_host(BIGINT) TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
