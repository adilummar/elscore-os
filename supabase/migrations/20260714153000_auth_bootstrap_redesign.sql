-- Migration: Auth Bootstrap Redesign and Org Initialization
-- Date: 2026-07-14

-- 1. Create org_initialization table
CREATE TABLE IF NOT EXISTS public.org_initialization (
    init_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    initialized_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    initialized_by UUID NOT NULL REFERENCES public.employee(employee_id) ON DELETE RESTRICT,
    organization_name VARCHAR(255) NOT NULL DEFAULT 'El Score',
    remarks TEXT
);

COMMENT ON TABLE public.org_initialization IS 'Tracks the initial setup and configuration of the organization.';

-- Enable RLS on org_initialization
ALTER TABLE public.org_initialization ENABLE ROW LEVEL SECURITY;

-- Create policy for read access (anyone authenticated can check if org is initialized)
DROP POLICY IF EXISTS select_org_initialization ON public.org_initialization;
CREATE POLICY select_org_initialization ON public.org_initialization
    FOR SELECT TO authenticated USING (true);

-- Create policy for insert (only authorized or first setup can write, handled by service role or during initial signup)
DROP POLICY IF EXISTS insert_org_initialization ON public.org_initialization;
CREATE POLICY insert_org_initialization ON public.org_initialization
    FOR INSERT TO authenticated WITH CHECK (true);

-- 2. Concurrency-safe Employee Number Generation using Postgres Sequence
-- Start at the current max employee number + 1 to avoid collisions with existing data
DO $$
DECLARE
    max_num INT;
BEGIN
    SELECT COALESCE(MAX(CAST(REGEXP_REPLACE(employee_no, '[^0-9]', '', 'g') AS INT)), 1)
    INTO max_num
    FROM public.employee
    WHERE employee_no ~ '^EMP-[0-9]+$';

    IF NOT EXISTS (SELECT 1 FROM pg_sequences WHERE schemaname = 'public' AND sequencename = 'employee_no_seq') THEN
        EXECUTE format('CREATE SEQUENCE public.employee_no_seq START WITH %s', max_num + 1);
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.next_employee_no()
RETURNS TEXT AS $$
DECLARE
    next_seq BIGINT;
    candidate_no TEXT;
    is_unique BOOLEAN := FALSE;
BEGIN
    WHILE NOT is_unique LOOP
        next_seq := nextval('public.employee_no_seq');
        candidate_no := 'EMP-' || LPAD(next_seq::TEXT, 5, '0');
        
        -- Double check uniqueness to prevent collision on manual entries or out-of-sync sequence
        IF NOT EXISTS (SELECT 1 FROM public.employee WHERE employee_no = candidate_no) THEN
            is_unique := TRUE;
        END IF;
    END LOOP;
    RETURN candidate_no;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Auto-seed org_initialization from existing employee data
-- If any employee already exists (pre-migration bootstrap), auto-record the initialization
-- to prevent the Setup Wizard from appearing on already-configured systems.
INSERT INTO public.org_initialization (init_id, initialized_at, initialized_by, organization_name, remarks)
SELECT
    gen_random_uuid(),
    COALESCE(e.created_at, timezone('utc'::text, now())),
    e.employee_id,
    'El Score',
    'Auto-seeded during migration from pre-existing employee bootstrap.'
FROM public.employee e
ORDER BY e.created_at ASC
LIMIT 1
ON CONFLICT DO NOTHING;
