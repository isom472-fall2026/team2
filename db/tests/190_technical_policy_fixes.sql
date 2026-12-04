-- Run on a disposable database after both #190 migrations. All fixtures roll back.
BEGIN;

INSERT INTO auth.users(id, email) VALUES
('00000000-0000-0000-0000-000000000001', 'partner@example.invalid'),
('00000000-0000-0000-0000-000000000002', 'different-partner@example.invalid'),
('00000000-0000-0000-0000-000000000003', 'incoming@example.invalid');

INSERT INTO public.country(id, name) VALUES (900001, 'Invented test country');
INSERT INTO public.partneruniversity(university_id, name, location) VALUES (900010, 'Demo partner', 900001);
INSERT INTO public.coordinator(coordinator_id, name, email, university, user_id, email_accepted) VALUES
(900001, 'Demo coordinator', 'partner@example.invalid', 900010, '00000000-0000-0000-0000-000000000001', TRUE),
(900002, 'Different coordinator', 'different-partner@example.invalid', 900010, '00000000-0000-0000-0000-000000000002', TRUE);
INSERT INTO public.incomingstudentauth(student_id, student_email, name, user_id) VALUES
(900001, 'incoming@example.invalid', 'Demo incoming', '00000000-0000-0000-0000-000000000003');
INSERT INTO public.exchange_cycle(id, semester, academic_year, nominations_o, nominations_c, application_o, application_c, cycle_start, cycle_end)
VALUES (900001, 'Fall', '2026/2027', now()-interval '1 day', now()+interval '30 days', now()-interval '1 day', now()+interval '30 days', now()+interval '60 days', now()+interval '200 days');
INSERT INTO public.studentnominations(id, coordinator_id, student_name, student_email, semester) VALUES
(900001, 900001, 'Demo incoming', 'incoming@example.invalid', 900001),
(900002, 900002, 'Other nominee', 'different-incoming@example.invalid', 900001),
(900003, 900001, 'Not started', 'not-started@example.invalid', 900001);
INSERT INTO public.inboundapplication(application_id, student_id, nomination_id, semester_applied_for, email, first_name, last_name, application_status)
VALUES (900001, 900001, 900001, 900001, 'incoming@example.invalid', 'Demo', 'Incoming', 'Draft'),
       (900002, 900001, 900001, 900001, 'incoming@example.invalid', 'Demo', 'Incoming', 'Rejected'),
       (900003, NULL, 900002, 900001, 'different-incoming@example.invalid', 'Other', 'Nominee', 'In Review');

SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
DO $$
BEGIN
    IF (SELECT array_agg(nomination_id) FROM public.get_partner_nominee_progress(ARRAY[900001, 900002, 900003]::BIGINT[]))
        IS DISTINCT FROM ARRAY[900001]::BIGINT[] THEN
        RAISE EXCEPTION 'Progress should only list the caller''s own nominations with applications';
    END IF;
    IF (SELECT application_status FROM public.get_partner_nominee_progress(ARRAY[900001]::BIGINT[])) IS DISTINCT FROM 'Draft' THEN
        RAISE EXCEPTION 'The current draft should take precedence over a rejected application';
    END IF;
    IF EXISTS (SELECT 1 FROM public.inboundapplication WHERE nomination_id = 900001) THEN
        RAISE EXCEPTION 'A partner coordinator could read an application row directly';
    END IF;
END;
$$;

SET LOCAL request.jwt.claim.sub = '00000000-0000-0000-0000-000000000003';
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.inboundapplication WHERE application_id = 900001) THEN
        RAISE EXCEPTION 'The incoming applicant lost access to their draft';
    END IF;
    IF EXISTS (SELECT 1 FROM public.get_partner_nominee_progress(ARRAY[900001]::BIGINT[])) THEN
        RAISE EXCEPTION 'A non-coordinator saw nomination progress through the partner function';
    END IF;
END;
$$;

ROLLBACK;
