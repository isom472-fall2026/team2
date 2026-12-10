BEGIN;

CREATE TABLE public.checklist_item (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    inbound_application_id INT REFERENCES public.inboundapplication(application_id) ON DELETE CASCADE,
    outbound_application_id BIGINT REFERENCES public.outboundapplication(application_id) ON DELETE CASCADE,
    item_key TEXT NOT NULL,
    UNIQUE (inbound_application_id, item_key),
    UNIQUE (outbound_application_id, item_key),
    CHECK (
        (inbound_application_id IS NOT NULL AND outbound_application_id IS NULL
            AND item_key IN ('accommodation', 'visa', 'arrival_date', 'insurance'))
        OR (outbound_application_id IS NOT NULL AND inbound_application_id IS NULL
            AND item_key IN ('course_equivalency_form', 'host_application', 'visa', 'flight_booking'))
    )
);

ALTER TABLE public.checklist_item ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.checklist_item FROM PUBLIC, anon, authenticated;
GRANT SELECT, DELETE ON public.checklist_item TO authenticated;
GRANT INSERT (inbound_application_id, outbound_application_id, item_key)
ON public.checklist_item TO authenticated;

-- The outbound review records approval as Accepted. Incoming Accepted is conditional.
CREATE POLICY "Students can access their own approved application checklist"
ON public.checklist_item FOR ALL TO authenticated
USING (
    (SELECT public.get_maintenance_mode()) IS FALSE
    AND (
        EXISTS (
            SELECT 1 FROM public.inboundapplication AS application
            JOIN public.incomingstudentauth AS student ON student.student_id = application.student_id
            WHERE application.application_id = checklist_item.inbound_application_id
              AND application.application_status = 'Approved'
              AND student.user_id = (SELECT auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.outboundapplication AS application
            JOIN public.kustudentauth AS student ON student.student_id = application.student_id
            WHERE application.application_id = checklist_item.outbound_application_id
              AND application.application_status IN ('Accepted', 'Approved')
              AND student.user_id = (SELECT auth.uid())
        )
    )
);

-- Checklist rows follow the application's test-data lifecycle through the foreign keys.
CREATE POLICY "Testing limits checklist completion"
ON public.checklist_item AS RESTRICTIVE FOR INSERT TO authenticated
WITH CHECK (
    public.testing_change_allowed(
        CASE WHEN inbound_application_id IS NOT NULL THEN 'inboundapplication' ELSE 'outboundapplication' END,
        COALESCE(inbound_application_id, outbound_application_id)::TEXT
    )
);

CREATE POLICY "Testing limits checklist removal"
ON public.checklist_item AS RESTRICTIVE FOR DELETE TO authenticated
USING (
    public.testing_change_allowed(
        CASE WHEN inbound_application_id IS NOT NULL THEN 'inboundapplication' ELSE 'outboundapplication' END,
        COALESCE(inbound_application_id, outbound_application_id)::TEXT
    )
);

NOTIFY pgrst, 'reload schema';

COMMIT;
