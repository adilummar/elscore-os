-- Migration: Create Missing Sprints 1-5 Tables (Task Type, Task, Temporary Acting Assignment)
-- Date: 2026-07-15

-- =========================================================================
-- 1. TASK TYPE TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.task_type (
    task_type_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    department_id UUID NOT NULL REFERENCES public.department(department_id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_by UUID REFERENCES public.employee(employee_id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_by UUID REFERENCES public.employee(employee_id) ON DELETE SET NULL,
    CONSTRAINT uq_task_type_name_dept UNIQUE (name, department_id)
);

COMMENT ON TABLE public.task_type IS 'Defines categories of tasks belonging to specific departments.';
COMMENT ON COLUMN public.task_type.task_type_id IS 'Unique identifier for the task type.';
COMMENT ON COLUMN public.task_type.name IS 'Readable name of the task category.';
COMMENT ON COLUMN public.task_type.department_id IS 'Link to the department that owns this task type.';

-- =========================================================================
-- 2. TASK TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.task (
    task_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_type_id UUID NOT NULL REFERENCES public.task_type(task_type_id) ON DELETE RESTRICT,
    task_number VARCHAR(50) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    department_id UUID NOT NULL REFERENCES public.department(department_id) ON DELETE CASCADE,
    assigned_to UUID NOT NULL REFERENCES public.employee(employee_id) ON DELETE CASCADE,
    assigned_by UUID NOT NULL REFERENCES public.employee(employee_id) ON DELETE CASCADE,
    priority VARCHAR(20) NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Critical')),
    status VARCHAR(50) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'On Hold', 'Completed', 'Verified', 'Closed', 'Cancelled')),
    parent_task_id UUID REFERENCES public.task(task_id) ON DELETE CASCADE,
    module VARCHAR(100),
    verification_required BOOLEAN NOT NULL DEFAULT FALSE,
    remarks TEXT,
    due_date DATE NOT NULL,
    completion_date TIMESTAMPTZ,
    closed_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_by UUID REFERENCES public.employee(employee_id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_by UUID REFERENCES public.employee(employee_id) ON DELETE SET NULL
);

COMMENT ON TABLE public.task IS 'Centralized task entries for tracking individual or team progress.';
COMMENT ON COLUMN public.task.task_id IS 'Unique identifier for the task.';
COMMENT ON COLUMN public.task.task_number IS 'Human readable unique task format key (e.g. TSK-10002).';

-- =========================================================================
-- 3. TEMPORARY ACTING ASSIGNMENT TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.temporary_acting_assignment (
    temporary_acting_assignment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES public.employee(employee_id) ON DELETE CASCADE,
    acting_role_id UUID NOT NULL REFERENCES public.role(role_id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_by UUID REFERENCES public.employee(employee_id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_by UUID REFERENCES public.employee(employee_id) ON DELETE SET NULL,
    CONSTRAINT chk_acting_dates CHECK (start_date <= end_date)
);

COMMENT ON TABLE public.temporary_acting_assignment IS 'Tracks temporary acting assignment delegation for specific roles.';

-- =========================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================
ALTER TABLE public.task_type ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.temporary_acting_assignment ENABLE ROW LEVEL SECURITY;

-- Simple select/write access for authenticated system employees
DROP POLICY IF EXISTS select_task_type ON public.task_type;
CREATE POLICY select_task_type ON public.task_type FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS write_task_type ON public.task_type;
CREATE POLICY write_task_type ON public.task_type FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS select_task ON public.task;
CREATE POLICY select_task ON public.task FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS write_task ON public.task;
CREATE POLICY write_task ON public.task FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS select_acting_assignment ON public.temporary_acting_assignment;
CREATE POLICY select_acting_assignment ON public.temporary_acting_assignment FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS write_acting_assignment ON public.temporary_acting_assignment;
CREATE POLICY write_acting_assignment ON public.temporary_acting_assignment FOR ALL TO authenticated USING (true);

-- =========================================================================
-- 5. PERFORMANCE AND SEARCH INDEXES
-- =========================================================================
CREATE INDEX IF NOT EXISTS idx_task_type_dept ON public.task_type(department_id);
CREATE INDEX IF NOT EXISTS idx_task_number ON public.task(task_number);
CREATE INDEX IF NOT EXISTS idx_task_assignee ON public.task(assigned_to);
CREATE INDEX IF NOT EXISTS idx_task_dept ON public.task(department_id);
CREATE INDEX IF NOT EXISTS idx_task_parent ON public.task(parent_task_id);
CREATE INDEX IF NOT EXISTS idx_acting_assignee ON public.temporary_acting_assignment(employee_id);
CREATE INDEX IF NOT EXISTS idx_acting_role ON public.temporary_acting_assignment(acting_role_id);

-- =========================================================================
-- 6. TASK PERMISSIONS SEEDING & ROLE MAPPING
-- =========================================================================
INSERT INTO public.permission (permission_id, name, code, category, status, created_at)
VALUES
  (gen_random_uuid(), 'Create Tasks', 'task.create', 'task', 'Active', now()),
  (gen_random_uuid(), 'Update Tasks', 'task.update', 'task', 'Active', now()),
  (gen_random_uuid(), 'Assign Tasks', 'task.assign', 'task', 'Active', now()),
  (gen_random_uuid(), 'Verify Tasks', 'task.verify', 'task', 'Active', now()),
  (gen_random_uuid(), 'Close Tasks', 'task.close', 'task', 'Active', now()),
  (gen_random_uuid(), 'Cancel Tasks', 'task.cancel', 'task', 'Active', now()),
  (gen_random_uuid(), 'Manage Acting Roles', 'task.acting', 'task', 'Active', now())
ON CONFLICT (code) DO NOTHING;

-- Map permissions to CEO and HR roles in role_permission junction table
DO $$
DECLARE
  ceo_id UUID;
  hr_id UUID;
  perm_id UUID;
  perm_codes TEXT[] := ARRAY['task.create', 'task.update', 'task.assign', 'task.verify', 'task.close', 'task.cancel', 'task.acting'];
  target_code TEXT;
BEGIN
  -- Resolve role IDs
  SELECT r.role_id INTO ceo_id FROM public.role r WHERE r.name = 'CEO' LIMIT 1;
  SELECT r.role_id INTO hr_id FROM public.role r WHERE r.name = 'HR' LIMIT 1;

  -- Map permissions loop
  FOREACH target_code IN ARRAY perm_codes LOOP
    SELECT p.permission_id INTO perm_id FROM public.permission p WHERE p.code = target_code LIMIT 1;
    
    IF perm_id IS NOT NULL THEN
      IF ceo_id IS NOT NULL THEN
        INSERT INTO public.role_permission (role_permission_id, role_id, permission_id, scope, created_at)
        VALUES (gen_random_uuid(), ceo_id, perm_id, 'Organization', now())
        ON CONFLICT (role_id, permission_id) DO NOTHING;
      END IF;

      IF hr_id IS NOT NULL THEN
        INSERT INTO public.role_permission (role_permission_id, role_id, permission_id, scope, created_at)
        VALUES (gen_random_uuid(), hr_id, perm_id, 'Organization', now())
        ON CONFLICT (role_id, permission_id) DO NOTHING;
      END IF;
    END IF;
  END LOOP;
END;
$$;
