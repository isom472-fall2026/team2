BEGIN;

ALTER TABLE public.updates ADD COLUMN read_at TIMESTAMPTZ;

-- Only expose the read action. Students cannot edit update contents or recipients.
CREATE OR REPLACE FUNCTION public.mark_inbox_update_read(requested_update_id INT)
RETURNS TIMESTAMPTZ
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
    UPDATE public.updates AS message
    SET read_at = COALESCE(message.read_at, now())
    WHERE message.id = requested_update_id
      AND public.testing_change_allowed('updates', message.id::TEXT)
      AND (
          EXISTS (
              SELECT 1 FROM public.inboundapplication AS application
              JOIN public.incomingstudentauth AS student ON student.student_id = application.student_id
              WHERE application.application_id = message.inbound_application_id
                AND student.user_id = (SELECT auth.uid())
          )
          OR EXISTS (
              SELECT 1 FROM public.outboundapplication AS application
              JOIN public.kustudentauth AS student ON student.student_id = application.student_id
              WHERE application.application_id = message.outbound_application_id
                AND student.user_id = (SELECT auth.uid())
          )
          OR EXISTS (
              SELECT 1 FROM public.support_request AS request
              JOIN public.incomingstudentauth AS student ON student.student_id = request.student_id
              WHERE request.id = message.support_request_id
                AND student.user_id = (SELECT auth.uid())
          )
      )
    RETURNING message.read_at;
$$;

REVOKE ALL ON FUNCTION public.mark_inbox_update_read(INT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mark_inbox_update_read(INT) TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
