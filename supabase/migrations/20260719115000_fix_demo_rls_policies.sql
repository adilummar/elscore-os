-- Migration: Fix Row Level Security (RLS) Policies for public.demo table
-- Date: 2026-07-19

-- 1. Enable RLS
ALTER TABLE public.demo ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies to prevent conflicts
DROP POLICY IF EXISTS select_demo ON public.demo;
DROP POLICY IF EXISTS insert_demo ON public.demo;
DROP POLICY IF EXISTS update_demo ON public.demo;
DROP POLICY IF EXISTS delete_demo ON public.demo;
DROP POLICY IF EXISTS all_demo ON public.demo;

-- 3. Create SELECT policy
CREATE POLICY select_demo ON public.demo
    FOR SELECT
    TO authenticated
    USING (true);

-- 4. Create INSERT policy
-- Allows insert to authenticated employees holding 'revenue.view' permission (CEO, Sales Head, Sales Counsellors)
CREATE POLICY insert_demo ON public.demo
    FOR INSERT
    TO authenticated
    WITH CHECK (
        public.has_permission('revenue.view')
    );

-- 5. Create UPDATE policy
CREATE POLICY update_demo ON public.demo
    FOR UPDATE
    TO authenticated
    USING (
        public.has_permission('revenue.view')
    )
    WITH CHECK (
        public.has_permission('revenue.view')
    );

-- 6. Create DELETE policy
CREATE POLICY delete_demo ON public.demo
    FOR DELETE
    TO authenticated
    USING (
        public.has_permission('revenue.view')
    );
