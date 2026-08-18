-- Migration: Fix Row Level Security policies for org_initialization table
-- Date: 2026-07-14

-- 1. Drop existing policies to ensure clean state
DROP POLICY IF EXISTS insert_org_initialization ON public.org_initialization;
DROP POLICY IF EXISTS select_org_initialization ON public.org_initialization;

-- 2. Recreate select policy (any authenticated user can read initialization state)
CREATE POLICY select_org_initialization ON public.org_initialization
    FOR SELECT TO authenticated USING (true);

-- 3. Recreate insert policy (any authenticated user can perform the first-time setup insert)
CREATE POLICY insert_org_initialization ON public.org_initialization
    FOR INSERT TO authenticated WITH CHECK (true);
