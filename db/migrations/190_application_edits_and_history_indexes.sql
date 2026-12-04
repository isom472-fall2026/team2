-- #190. Preserve versioned edits when application IDs collide and index both history lookups.
BEGIN;

SET LOCAL lock_timeout = '5s';

CREATE INDEX IF NOT EXISTS inboundapplication_original_idx ON public.inboundapplication (original_application_id);
CREATE INDEX IF NOT EXISTS outboundapplication_original_idx ON public.outboundapplication (original_application_id);

CREATE OR REPLACE FUNCTION public.modify_inbound_application(
    requested_application_id INT,
    requested_changes JSONB
)
RETURNS public.inboundapplication
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    -- The nomination, the semester and the owner stay with the application. Documents can be
    -- replaced but are checked separately below.
    editable_fields CONSTANT TEXT[] := ARRAY[
        'first_name', 'middle_name', 'last_name', 'gender', 'birthdate',
        'country_of_residence', 'nationality', 'passport_issuing_country',
        'passport_number', 'passport_expiry_date', 'phone_number', 'is_whatsapp_available',
        'major', 'current_year_of_study', 'gpa', 'max_gpa', 'credits_passed', 'max_credits',
        'expected_graduation_date', 'english_evidence_type'
    ];
    old_row public.inboundapplication;
    new_row public.inboundapplication;
    allowed_changes JSONB;
    inserted_row public.inboundapplication;
    file_fields CONSTANT TEXT[] := ARRAY['passport_copy', 'transcript', 'profile_photo',
        'cv', 'english_evidence', 'criminal_record_certificate'];
    file_field TEXT;
    file_path TEXT;
    file_prefix TEXT;
    editor_is_coordinator BOOLEAN := public.is_ku_coordinator();
BEGIN
    IF public.get_maintenance_mode() IS DISTINCT FROM FALSE
       OR (
            public.is_testing_mode_enabled() IS TRUE
            AND NOT public.is_testing_record('inboundapplication', requested_application_id::TEXT)
        ) THEN
        RAISE EXCEPTION USING
            ERRCODE = '42501',
            MESSAGE = 'This application cannot be changed in the current mode';
    END IF;

    SELECT * INTO old_row
    FROM public.inboundapplication
    WHERE application_id = requested_application_id
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Application not found';
    END IF;

    IF NOT editor_is_coordinator AND NOT EXISTS (
        SELECT 1
        FROM public.incomingstudentauth AS student
        WHERE student.student_id = old_row.student_id
          AND student.user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION USING
            ERRCODE = '42501',
            MESSAGE = 'Only the student who applied or a KU coordinator can edit this application';
    END IF;

    IF old_row.application_status NOT IN ('Submitted', 'In Review', 'Pending Interview') THEN
        RAISE EXCEPTION 'Only an application awaiting a decision can be edited';
    END IF;

    SELECT COALESCE(jsonb_object_agg(key, value), '{}'::JSONB)
    INTO allowed_changes
    FROM jsonb_each(COALESCE(requested_changes, '{}'::JSONB))
    WHERE key = ANY(editable_fields);

    -- A new document must already be uploaded into this version's own folder; otherwise any
    -- path, including another student's file, could be attached to the application.
    FOREACH file_field IN ARRAY file_fields LOOP
        file_path := requested_changes ->> file_field;
        CONTINUE WHEN file_path IS NULL OR file_path IS NOT DISTINCT FROM (to_jsonb(old_row) ->> file_field);
        file_prefix := old_row.student_id::TEXT || '/' || old_row.application_id::TEXT || '/' || file_field || '/';
        IF left(file_path, length(file_prefix)) <> file_prefix
           OR NOT EXISTS (
                SELECT 1 FROM storage.objects
                WHERE bucket_id = 'inbound-application-files' AND name = file_path
            ) THEN
            RAISE EXCEPTION USING
                ERRCODE = '22023',
                MESSAGE = format('The new %s was not uploaded for this application', replace(file_field, '_', ' '));
        END IF;
        allowed_changes := allowed_changes || jsonb_build_object(file_field, file_path);
    END LOOP;

    new_row := jsonb_populate_record(old_row, allowed_changes);
    new_row.original_application_id := COALESCE(old_row.original_application_id, old_row.application_id);
    new_row.status_updated_at := now();

    -- The old row leaves the one-application-per-nomination indexes before its copy enters them.
    PERFORM set_config('app.application_review', 'true', true);
    UPDATE public.inboundapplication
    SET application_status = 'Modified', status_updated_at = now()
    WHERE application_id = old_row.application_id;

    -- Let the unique index arbitrate concurrent inserts, and retry only application ID conflicts.
    FOR attempt IN 1..5 LOOP
        new_row.application_id := 100000000 + floor(random() * 2000000000)::INT;
        INSERT INTO public.inboundapplication
        SELECT (new_row).*
        ON CONFLICT (application_id) DO NOTHING
        RETURNING * INTO inserted_row;
        EXIT WHEN FOUND;
    END LOOP;
    IF inserted_row.application_id IS NULL THEN
        RAISE EXCEPTION 'Could not allocate an application ID. Please save your changes again.';
    END IF;
    new_row := inserted_row;

    -- The student's inbox and the coordinator's history follow the current version.
    UPDATE public.updates
    SET inbound_application_id = new_row.application_id
    WHERE inbound_application_id = old_row.application_id;

    INSERT INTO public.application_status_log(inbound_application_id, old_status, new_status, reason)
    VALUES (
        old_row.application_id,
        old_row.application_status,
        'Modified',
        format('Edited by %s; replaced by application %s',
            CASE WHEN editor_is_coordinator THEN 'a KU coordinator' ELSE 'the student' END,
            new_row.application_id)
    );

    RETURN new_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.modify_outbound_application(
    requested_application_id BIGINT,
    requested_changes JSONB
)
RETURNS public.outboundapplication
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    -- Only the owner stays with the application. Documents, the semester and the preferred
    -- university are checked separately below.
    editable_fields CONSTANT TEXT[] := ARRAY[
        'first_name', 'middle_name', 'last_name', 'gender', 'birthdate',
        'nationality', 'passport_issuing_country', 'passport_number', 'passport_expiry_date',
        'civil_id_number', 'civil_id_expiry', 'phone_number', 'is_whatsapp_available',
        'major', 'current_year_of_study', 'gpa', 'credits_passed', 'expected_graduation_semester',
        'university_id', 'semester_applied_for'
    ];
    old_row public.outboundapplication;
    new_row public.outboundapplication;
    allowed_changes JSONB;
    inserted_row public.outboundapplication;
    file_fields CONSTANT TEXT[] := ARRAY['civil_id_copy', 'passport_copy', 'transcript', 'profile_photo', 'cv'];
    file_field TEXT;
    file_path TEXT;
    file_prefix TEXT;
    editor_is_coordinator BOOLEAN := public.is_ku_coordinator();
BEGIN
    IF public.get_maintenance_mode() IS DISTINCT FROM FALSE
       OR (
            public.is_testing_mode_enabled() IS TRUE
            AND NOT public.is_testing_record('outboundapplication', requested_application_id::TEXT)
        ) THEN
        RAISE EXCEPTION USING
            ERRCODE = '42501',
            MESSAGE = 'This application cannot be changed in the current mode';
    END IF;

    SELECT * INTO old_row
    FROM public.outboundapplication
    WHERE application_id = requested_application_id
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Application not found';
    END IF;

    IF NOT editor_is_coordinator AND NOT EXISTS (
        SELECT 1
        FROM public.kustudentauth AS student
        WHERE student.student_id = old_row.student_id
          AND student.user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION USING
            ERRCODE = '42501',
            MESSAGE = 'Only the student who applied or a KU coordinator can edit this application';
    END IF;

    IF old_row.application_status NOT IN ('Submitted', 'In Review', 'Pending Interview') THEN
        RAISE EXCEPTION 'Only an application awaiting a decision can be edited';
    END IF;

    SELECT COALESCE(jsonb_object_agg(key, value), '{}'::JSONB)
    INTO allowed_changes
    FROM jsonb_each(COALESCE(requested_changes, '{}'::JSONB))
    WHERE key = ANY(editable_fields);

    -- A new document must already be uploaded into this version's own folder; otherwise any
    -- path, including another student's file, could be attached to the application.
    FOREACH file_field IN ARRAY file_fields LOOP
        file_path := requested_changes ->> file_field;
        CONTINUE WHEN file_path IS NULL OR file_path IS NOT DISTINCT FROM (to_jsonb(old_row) ->> file_field);
        file_prefix := old_row.student_id::TEXT || '/' || old_row.application_id::TEXT || '/' || file_field || '/';
        IF left(file_path, length(file_prefix)) <> file_prefix
           OR NOT EXISTS (
                SELECT 1 FROM storage.objects
                WHERE bucket_id = 'outbound-application-files' AND name = file_path
            ) THEN
            RAISE EXCEPTION USING
                ERRCODE = '22023',
                MESSAGE = format('The new %s was not uploaded for this application', replace(file_field, '_', ' '));
        END IF;
        allowed_changes := allowed_changes || jsonb_build_object(file_field, file_path);
    END LOOP;

    new_row := jsonb_populate_record(old_row, allowed_changes);

    -- The same rules a new application meets: a semester still taking applications and a
    -- partner university that is available. Keeping the current choice is always allowed.
    IF new_row.semester_applied_for IS DISTINCT FROM old_row.semester_applied_for
       AND NOT EXISTS (
            SELECT 1 FROM public.exchange_cycle AS cycle
            WHERE cycle.id = new_row.semester_applied_for
              AND cycle.application_c >= now()
        ) THEN
        RAISE EXCEPTION USING
            ERRCODE = '22023',
            MESSAGE = 'Choose a KU semester that is still accepting applications';
    END IF;
    IF new_row.university_id IS DISTINCT FROM old_row.university_id
       AND NOT EXISTS (
            SELECT 1 FROM public.partneruniversity AS university
            WHERE university.university_id = new_row.university_id
              AND university.available IS TRUE
        ) THEN
        RAISE EXCEPTION USING
            ERRCODE = '22023',
            MESSAGE = 'Choose an available partner university';
    END IF;
    new_row.original_application_id := COALESCE(old_row.original_application_id, old_row.application_id);
    new_row.status_updated_at := now();

    -- The old row leaves the one-application-per-nomination indexes before its copy enters them.
    PERFORM set_config('app.application_review', 'true', true);
    UPDATE public.outboundapplication
    SET application_status = 'Modified', status_updated_at = now()
    WHERE application_id = old_row.application_id;

    -- Let the unique index arbitrate concurrent inserts, and retry only application ID conflicts.
    FOR attempt IN 1..5 LOOP
        new_row.application_id := 1000000000000000 + floor(random() * 8000000000000000)::BIGINT;
        INSERT INTO public.outboundapplication
        SELECT (new_row).*
        ON CONFLICT (application_id) DO NOTHING
        RETURNING * INTO inserted_row;
        EXIT WHEN FOUND;
    END LOOP;
    IF inserted_row.application_id IS NULL THEN
        RAISE EXCEPTION 'Could not allocate an application ID. Please save your changes again.';
    END IF;
    new_row := inserted_row;

    -- Keep the old version's proposed courses as evidence while its edited copy starts
    -- with the same list, ready for the student's next changes.
    INSERT INTO public.outbound_course_choices(application_id, subject_code, course_display_code, course_title, credits, created_at, updated_at)
    SELECT new_row.application_id, subject_code, course_display_code, course_title, credits, created_at, updated_at
    FROM public.outbound_course_choices WHERE application_id = old_row.application_id;

    -- The student's inbox, alternative offers and the coordinator's history follow the
    -- current version.
    UPDATE public.updates
    SET outbound_application_id = new_row.application_id
    WHERE outbound_application_id = old_row.application_id;

    UPDATE public.outbound_offers
    SET application_id = new_row.application_id
    WHERE application_id = old_row.application_id;

    INSERT INTO public.application_status_log(application_id, old_status, new_status, reason)
    VALUES (
        old_row.application_id,
        old_row.application_status,
        'Modified',
        format('Edited by %s; replaced by application %s',
            CASE WHEN editor_is_coordinator THEN 'a KU coordinator' ELSE 'the student' END,
            new_row.application_id)
    );

    RETURN new_row;
END;
$$;

NOTIFY pgrst, 'reload schema';

COMMIT;
