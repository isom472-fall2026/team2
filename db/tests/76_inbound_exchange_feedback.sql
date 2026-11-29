-- Run against a disposable database. Fixtures and changes roll back.
BEGIN;

CREATE FUNCTION pg_temp.expect_error(statement TEXT, expected_state TEXT)
RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE caught TEXT;
BEGIN
    BEGIN
        EXECUTE statement;
    EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS caught = RETURNED_SQLSTATE;
    END;
    IF caught IS DISTINCT FROM expected_state THEN
        RAISE EXCEPTION 'Expected SQLSTATE %, got % for %', expected_state, caught, statement;
    END IF;
END;
$$;

INSERT INTO auth.users(id, email) VALUES
    ('00000000-0000-0000-0000-000000000001', 'incoming-one@example.invalid'),
    ('00000000-0000-0000-0000-000000000002', 'incoming-two@example.invalid'),
    ('00000000-0000-0000-0000-000000000003', 'demo-coordinator@ku.edu.kw'),
    ('00000000-0000-0000-0000-000000000004', 'partner@example.invalid');
INSERT INTO public.country(id, name) VALUES (900076, 'Invented test country');
INSERT INTO public.partneruniversity(university_id, name, location) VALUES
    (4, 'Demo KU', 900076), (900076, 'Demo home university', 900076);
INSERT INTO public.coordinator(coordinator_id, name, email, university, user_id, email_accepted) VALUES
    (900076, 'Demo KU coordinator', 'demo-coordinator@ku.edu.kw', 4, '00000000-0000-0000-0000-000000000003', TRUE),
    (900077, 'Demo partner coordinator', 'partner@example.invalid', 900076, '00000000-0000-0000-0000-000000000004', TRUE);
INSERT INTO public.incomingstudentauth(student_id, student_email, name, user_id) VALUES
    (900076, 'incoming-one@example.invalid', 'Demo student one', '00000000-0000-0000-0000-000000000001'),
    (900077, 'incoming-two@example.invalid', 'Demo student two', '00000000-0000-0000-0000-000000000002');

INSERT INTO public.exchange_cycle(id, semester, academic_year, cycle_start, cycle_end) VALUES
    (900076, 'Fall', '2025/2026', now() - interval '400 days', now() - interval '300 days'),
    (900077, 'Spring', '2025/2026', now() - interval '290 days', now() - interval '190 days'),
    (900078, 'Fall', '2026/2027', now() - interval '95 days', now() - interval '5 days'),
    (900079, 'Spring', '2026/2027', now() + interval '5 days', now() + interval '120 days');

INSERT INTO public.studentnominations(id, coordinator_id, student_name, student_email, semester) VALUES
    (900076, 900077, 'Demo student one', 'incoming-one@example.invalid', 900076),
    (900077, 900077, 'Demo student two', 'incoming-two@example.invalid', 900076),
    (900078, 900077, 'Demo student one', 'incoming-one@example.invalid', 900077),
    (900079, 900077, 'Demo student one', 'incoming-one@example.invalid', 900078),
    (900080, 900077, 'Demo student one', 'incoming-one@example.invalid', 900079);

SELECT set_config('app.application_review', 'true', true);
INSERT INTO public.inboundapplication(application_id, student_id, nomination_id, semester_applied_for, email, first_name, last_name, application_status) VALUES
    (900076, 900076, 900076, 900076, 'incoming-one@example.invalid', 'Demo', 'One', 'Approved'),
    (900077, 900077, 900077, 900076, 'incoming-two@example.invalid', 'Demo', 'Two', 'Approved'),
    (900078, 900076, 900078, 900077, 'incoming-one@example.invalid', 'Demo', 'One', 'Approved'),
    (900079, 900076, 900079, 900078, 'incoming-one@example.invalid', 'Demo', 'One', 'Accepted'),
    (900080, 900076, 900080, 900079, 'incoming-one@example.invalid', 'Demo', 'One', 'Approved');
INSERT INTO public.feedback(iapplicationid, details) VALUES (900078, 'Older incoming comment.');

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);

SELECT pg_temp.expect_error('INSERT INTO public.inbound_feedback (application_id) VALUES (900076)', '23502');
SELECT pg_temp.expect_error('INSERT INTO public.inbound_feedback (application_id, rating) VALUES (900076, 0)', '23514');
SELECT pg_temp.expect_error('INSERT INTO public.inbound_feedback (application_id, rating) VALUES (900076, 6)', '23514');
SELECT pg_temp.expect_error('INSERT INTO public.inbound_feedback (application_id, rating) VALUES (900076, 3.5)', '23514');
SELECT pg_temp.expect_error('INSERT INTO public.inbound_feedback (application_id, rating) VALUES (900077, 5)', '42501');
SELECT pg_temp.expect_error('INSERT INTO public.inbound_feedback (application_id, rating) VALUES (900078, 5)', '42501');
SELECT pg_temp.expect_error('INSERT INTO public.inbound_feedback (application_id, rating) VALUES (900079, 5)', '42501');
SELECT pg_temp.expect_error('INSERT INTO public.inbound_feedback (application_id, rating) VALUES (900080, 5)', '42501');
SELECT pg_temp.expect_error($statement$INSERT INTO public.feedback (iapplicationid, details) VALUES (900076, 'Bypass')$statement$, '42501');

INSERT INTO public.inbound_feedback (application_id, rating, comment)
VALUES (900076, 5, E'  Helpful  staff\n  شكراً  ');
SELECT pg_temp.expect_error('INSERT INTO public.inbound_feedback (application_id, rating) VALUES (900076, 1)', '23505');
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM public.inbound_feedback_history
        WHERE application_id = 900076 AND rating = 5 AND comment = E'  Helpful  staff\n  شكراً  '
    ) OR NOT EXISTS (
        SELECT 1 FROM public.inbound_feedback_history
        WHERE application_id = 900078 AND rating IS NULL AND comment = 'Older incoming comment.'
    ) THEN
        RAISE EXCEPTION 'The author cannot see their saved rating and verbatim comment or their legacy comment';
    END IF;
END;
$$;

SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
INSERT INTO public.inbound_feedback (application_id, rating) VALUES (900077, 4);
DO $$
BEGIN
    IF (SELECT count(*) FROM public.inbound_feedback_history) <> 1 OR NOT EXISTS (
        SELECT 1 FROM public.inbound_feedback_history WHERE application_id = 900077 AND comment IS NULL
    ) OR EXISTS (SELECT 1 FROM public.feedback WHERE iapplicationid = 900078) THEN
        RAISE EXCEPTION 'Incoming students should see only their own feedback, with or without a comment';
    END IF;
END;
$$;

SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000003', true);
DO $$
BEGIN
    IF (SELECT count(*) FROM public.inbound_feedback_history WHERE home_university = 'Demo home university') <> 3
        OR (SELECT count(*) FROM public.inbound_feedback_history WHERE semester = 'Fall' AND academic_year = '2025/2026') <> 2 THEN
        RAISE EXCEPTION 'The KU coordinator cannot see all feedback with university and semester';
    END IF;
END;
$$;

SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000004', true);
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM public.inbound_feedback_history)
        OR EXISTS (SELECT 1 FROM public.feedback WHERE iapplicationid IS NOT NULL) THEN
        RAISE EXCEPTION 'A partner coordinator can see inbound feedback';
    END IF;
END;
$$;

SET LOCAL ROLE anon;
SELECT pg_temp.expect_error('SELECT * FROM public.inbound_feedback_history', '42501');
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM public.feedback WHERE iapplicationid IS NOT NULL) THEN
        RAISE EXCEPTION 'A visitor can see older inbound feedback';
    END IF;
END;
$$;

ROLLBACK;
