-- Migration: Create Business Calendar and Daily Objectives Tables
-- Version: 1.0
-- Created: 2026-07-15

-- =========================================================================
-- 1. BUSINESS CALENDAR TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.business_calendar (
    calendar_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    working_days TEXT[] NOT NULL, -- e.g. {'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'}
    office_start_time TIME NOT NULL, -- e.g. '09:00:00'
    office_end_time TIME NOT NULL, -- e.g. '18:00:00'
    time_zone VARCHAR(50) NOT NULL DEFAULT 'UTC',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Seed default business calendar
INSERT INTO public.business_calendar (calendar_id, working_days, office_start_time, office_end_time, time_zone)
VALUES ('c1a5b8d2-4321-4f8e-90ab-123456789012', '{Monday, Tuesday, Wednesday, Thursday, Friday}', '09:00:00', '18:00:00', 'Asia/Kolkata')
ON CONFLICT (calendar_id) DO NOTHING;

-- =========================================================================
-- 2. BUSINESS HOLIDAY TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.business_holiday (
    holiday_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    holiday_date DATE NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Seed some default holidays
INSERT INTO public.business_holiday (name, holiday_date)
VALUES 
('New Year Day', '2026-01-01'),
('Independence Day', '2026-08-15'),
('Christmas', '2026-12-25')
ON CONFLICT (holiday_date) DO NOTHING;

-- =========================================================================
-- 3. DAILY OBJECTIVE TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.daily_objective (
    objective_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES public.employee(employee_id) ON DELETE CASCADE,
    work_date DATE NOT NULL,
    objectives JSONB NOT NULL, -- Array of checklist items: [{ id: 1, title: 'task 1', done: false }]
    status VARCHAR(20) NOT NULL DEFAULT 'Pending' CONSTRAINT chk_objective_status CHECK (status IN ('Pending', 'Completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_employee_work_date UNIQUE (employee_id, work_date)
);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================
ALTER TABLE public.business_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_holiday ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_objective ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS select_business_calendar ON public.business_calendar;
CREATE POLICY select_business_calendar ON public.business_calendar FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS all_business_calendar ON public.business_calendar;
CREATE POLICY all_business_calendar ON public.business_calendar FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS select_business_holiday ON public.business_holiday;
CREATE POLICY select_business_holiday ON public.business_holiday FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS all_business_holiday ON public.business_holiday;
CREATE POLICY all_business_holiday ON public.business_holiday FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS select_daily_objective ON public.daily_objective;
CREATE POLICY select_daily_objective ON public.daily_objective FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS all_daily_objective ON public.daily_objective;
CREATE POLICY all_daily_objective ON public.daily_objective FOR ALL TO authenticated USING (true) WITH CHECK (true);
