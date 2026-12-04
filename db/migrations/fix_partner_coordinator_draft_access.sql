-- Fix: Partner coordinators should not see inbound application drafts
-- Add application_status <> 'Draft' filter to match KU coordinator access pattern

DROP POLICY IF EXISTS "Partner coordinators can read applications for own nominations" ON public.inboundapplication;

CREATE POLICY "Partner coordinators can read applications for own nominations"
ON public.inboundapplication
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.studentnominations AS nomination
        JOIN public.coordinator AS coordinator
          ON coordinator.coordinator_id = nomination.coordinator_id
        WHERE nomination.id = inboundapplication.nomination_id
          AND coordinator.user_id = (SELECT auth.uid())
          AND coordinator.email_accepted IS TRUE
    )
    AND inboundapplication.application_status <> 'Draft'
);