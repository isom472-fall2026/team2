-- Fix: USING/WITH CHECK mismatch in KU students' outbound application UPDATE policy
-- USING clause was too restrictive (only Draft), WITH CHECK allowed Draft or Submitted
-- Now both match: students can update Draft (tos=false) or Submitted (tos=true) applications

DROP POLICY IF EXISTS "KU students can update their outbound applications" ON public.outboundapplication;

CREATE POLICY "KU students can update their outbound applications"
ON public.outboundapplication
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.kustudentauth AS student
        WHERE student.user_id = (SELECT auth.uid())
          AND student.student_id = outboundapplication.student_id
    )
    AND (
        (application_status = 'Draft' AND tos IS FALSE)
        OR (application_status = 'Submitted' AND tos IS TRUE)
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