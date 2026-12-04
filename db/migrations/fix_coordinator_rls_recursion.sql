-- Fix RLS recursion risk in coordinator update policy
-- Replaces is_retired_university() with can_update_coordinator() SECURITY DEFINER function

-- 1. Create the new validation function
CREATE OR REPLACE FUNCTION public.can_update_coordinator(
    requested_coordinator_id INT,
    requested_email_accepted BOOLEAN,
    requested_university INT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    university_deleted BOOLEAN;
BEGIN
    -- Only KU coordinators can update coordinator profiles
    IF NOT public.is_ku_coordinator() THEN
        RETURN FALSE;
    END IF;

    -- Cannot approve a coordinator for a retired university
    IF requested_email_accepted IS TRUE THEN
        SELECT deleted_at IS NOT NULL
        INTO university_deleted
        FROM public.partneruniversity
        WHERE university_id = requested_university;

        IF university_deleted THEN
            RETURN FALSE;
        END IF;
    END IF;

    RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.can_update_coordinator(INT, BOOLEAN, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_update_coordinator(INT, BOOLEAN, INT) TO authenticated;

-- 2. Update the coordinator UPDATE policy to use the new function
DROP POLICY IF EXISTS "KU coordinators can update coordinator profiles" ON public.coordinator;

CREATE POLICY "KU coordinators can update coordinator profiles"
ON public.coordinator
FOR UPDATE
TO authenticated
USING ((SELECT public.is_ku_coordinator()))
WITH CHECK (
    public.can_update_coordinator(coordinator_id, email_accepted, university)
);

-- 3. Drop the old helper function (no longer used)
DROP FUNCTION IF EXISTS public.is_retired_university(INT);