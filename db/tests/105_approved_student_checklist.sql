-- Run on a disposable database built from schema.sql. All fixtures roll back.
BEGIN;

CREATE FUNCTION pg_temp.expect_denied(statement TEXT)
RETURNS VOID LANGUAGE plpgsql AS $$
BEGIN
    EXECUTE statement;
    RAISE EXCEPTION 'Expected permission denial for %', statement;
EXCEPTION WHEN insufficient_privilege THEN
    RETURN;
END;
$$;

INSERT INTO auth.users(id, email) VALUES
('00000000-0000-0000-0000-000000000001', 'checklist-outbound@ku.edu.kw'),
('00000000-0000-0000-0000-000000000002', 'checklist-inbound@example.invalid'),
('00000000-0000-0000-0000-000000000003', 'checklist-peer@ku.edu.kw'),
('00000000-0000-0000-0000-000000000004', 'checklist-office@ku.edu.kw');

INSERT INTO public.country(id, name) VALUES (900001, 'Invented checklist country');
INSERT INTO public.partneruniversity(university_id, name, location) VALUES
(4, 'Demo KU', 900001), (900010, 'Invented checklist partner', 900001);
INSERT INTO public.coordinator(coordinator_id, name, email, university, user_id, email_accepted) VALUES
(900001, 'Demo KU coordinator', 'checklist-office@ku.edu.kw', 4, '00000000-0000-0000-0000-000000000004', TRUE),
(900002, 'Demo partner coordinator', 'checklist-partner@example.invalid', 900010, NULL, TRUE);
INSERT INTO public.kustudentauth(student_id, student_email, name, user_id) VALUES
(900001, 'checklist-outbound@ku.edu.kw', 'Demo outbound student', '00000000-0000-0000-0000-000000000001'),
(900002, 'checklist-peer@ku.edu.kw', 'Demo peer', '00000000-0000-0000-0000-000000000003');
INSERT INTO public.incomingstudentauth(student_id, student_email, name, user_id) VALUES
(900001, 'checklist-inbound@example.invalid', 'Demo incoming student', '00000000-0000-0000-0000-000000000002');

INSERT INTO public.exchange_cycle(id, semester, academic_year, nominations_o, nominations_c, application_o, application_c) VALUES
(900001, 'Fall', '2027/2028', now() - interval '1 day', now() + interval '5 days', now() - interval '1 day', now() + interval '30 days'),
(900002, 'Spring', '2027/2028', now() - interval '1 day', now() + interval '5 days', now() - interval '1 day', now() + interval '30 days');
INSERT INTO public.studentnominations(id, coordinator_id, student_name, student_email, semester) VALUES
(900001, 900002, 'Demo incoming student', 'checklist-inbound@example.invalid', 900001),
(900002, 900002, 'Demo incoming student', 'checklist-inbound@example.invalid', 900002);

INSERT INTO public.inboundapplication(
    application_id, student_id, first_name, last_name, email, semester_applied_for,
    nomination_id, application_status, approval_type, criminal_record_certificate
) VALUES
(900001, 900001, 'Demo', 'Incoming', 'checklist-inbound@example.invalid', 900001, 900001, 'Approved', 'Unconditional', 'demo.pdf'),
(900002, 900001, 'Demo', 'Incoming', 'checklist-inbound@example.invalid', 900002, 900002, 'Accepted', 'Conditional', NULL);
INSERT INTO public.outboundapplication(application_id, student_id, first_name, last_name, semester_applied_for, university_id, application_status) VALUES
(900001, 900001, 'Demo', 'Outbound', 900001, 900010, 'Accepted'),
(900002, 900001, 'Demo', 'Outbound', 900002, 900010, 'In Review'),
(900003, 900002, 'Demo', 'Peer', 900001, 900010, 'Approved');

SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';

INSERT INTO public.checklist_item(outbound_application_id, item_key) VALUES
(900001, 'course_equivalency_form'), (900001, 'host_application'), (900001, 'visa'), (900001, 'flight_booking');
INSERT INTO public.checklist_item(outbound_application_id, item_key) VALUES (900001, 'visa')
ON CONFLICT (outbound_application_id, item_key) DO NOTHING;

DO $$ BEGIN
    IF (SELECT count(*) FROM public.checklist_item) <> 4 THEN
        RAISE EXCEPTION 'The outbound student could not read four distinct saved steps';
    END IF;
END $$;
DELETE FROM public.checklist_item WHERE outbound_application_id = 900001 AND item_key = 'flight_booking';
SELECT pg_temp.expect_denied($sql$INSERT INTO public.checklist_item(outbound_application_id, item_key) VALUES (900002, 'visa')$sql$);

SET LOCAL request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
INSERT INTO public.checklist_item(inbound_application_id, item_key) VALUES
(900001, 'accommodation'), (900001, 'visa'), (900001, 'arrival_date'), (900001, 'insurance');
DO $$ BEGIN
    IF (SELECT count(*) FROM public.checklist_item) <> 4
       OR EXISTS (SELECT 1 FROM public.checklist_item WHERE outbound_application_id IS NOT NULL) THEN
        RAISE EXCEPTION 'The incoming student did not see just their own four saved steps';
    END IF;
END $$;
SELECT pg_temp.expect_denied($sql$INSERT INTO public.checklist_item(inbound_application_id, item_key) VALUES (900002, 'visa')$sql$);

SET LOCAL request.jwt.claim.sub = '00000000-0000-0000-0000-000000000003';
INSERT INTO public.checklist_item(outbound_application_id, item_key) VALUES (900003, 'flight_booking');
DO $$ BEGIN
    IF (SELECT count(*) FROM public.checklist_item) <> 1 THEN
        RAISE EXCEPTION 'The peer student did not see just their own saved step';
    END IF;
    DELETE FROM public.checklist_item WHERE outbound_application_id = 900001;
    IF FOUND THEN
        RAISE EXCEPTION 'A peer student removed another student''s step';
    END IF;
END $$;
SELECT pg_temp.expect_denied($sql$INSERT INTO public.checklist_item(outbound_application_id, item_key) VALUES (900001, 'flight_booking')$sql$);

SET LOCAL request.jwt.claim.sub = '00000000-0000-0000-0000-000000000004';
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM public.checklist_item) THEN
        RAISE EXCEPTION 'A coordinator could read student checklists';
    END IF;
END $$;

RESET ROLE;
DO $$ BEGIN
    IF (SELECT count(*) FROM public.checklist_item WHERE outbound_application_id = 900001) <> 3
       OR EXISTS (SELECT 1 FROM public.checklist_item WHERE outbound_application_id = 900001 AND item_key = 'flight_booking') THEN
        RAISE EXCEPTION 'The outbound step removal did not persist';
    END IF;
END $$;
DELETE FROM public.outboundapplication WHERE application_id = 900001;
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM public.checklist_item WHERE outbound_application_id = 900001) THEN
        RAISE EXCEPTION 'Checklist rows survived application deletion';
    END IF;
END $$;

ROLLBACK;
