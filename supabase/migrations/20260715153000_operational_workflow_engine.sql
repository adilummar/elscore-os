-- Migration: Create Operational Workflow Engine Tables
-- Version: 1.0
-- Created: 2026-07-15

-- =========================================================================
-- 1. OPERATIONAL ASSIGNMENT TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.operational_assignment (
    assignment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    assigned_by UUID NOT NULL REFERENCES public.employee(employee_id) ON DELETE RESTRICT,
    assigned_to UUID NOT NULL REFERENCES public.employee(employee_id) ON DELETE RESTRICT,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    accepted_at TIMESTAMPTZ,
    rejected_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    escalated_at TIMESTAMPTZ,
    status VARCHAR(50) NOT NULL DEFAULT 'Assigned' CONSTRAINT chk_assignment_status CHECK (status IN ('Assigned', 'Accepted', 'Rejected', 'Completed', 'Cancelled', 'Escalated', 'Reopened')),
    priority VARCHAR(20) NOT NULL DEFAULT 'Normal' CONSTRAINT chk_assignment_priority CHECK (priority IN ('Low', 'Normal', 'High', 'Critical')),
    sla_due_at TIMESTAMPTZ,
    reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Partial Unique Index to ensure exactly one active assignment per business object at a time
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_operational_assignment 
ON public.operational_assignment (entity_type, entity_id) 
WHERE status IN ('Assigned', 'Accepted', 'Escalated');

-- =========================================================================
-- 2. OPERATIONAL OWNERSHIP TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.operational_ownership (
    ownership_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    owner_id UUID NOT NULL REFERENCES public.employee(employee_id) ON DELETE RESTRICT,
    ownership_type VARCHAR(50) NOT NULL DEFAULT 'Direct' CONSTRAINT chk_ownership_type CHECK (ownership_type IN ('Direct', 'Temporary', 'Department', 'Acting')),
    assigned_by UUID REFERENCES public.employee(employee_id) ON DELETE SET NULL,
    start_date TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    end_date TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Partial Unique Index to ensure exactly one active owner per business object at a time
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_operational_ownership 
ON public.operational_ownership (entity_type, entity_id) 
WHERE is_active = TRUE;

-- =========================================================================
-- 3. OPERATIONAL AUTOMATION RULE TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.operational_automation_rule (
    rule_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trigger_event VARCHAR(100) NOT NULL,
    condition_json JSONB,
    action_type VARCHAR(100) NOT NULL,
    action_config JSONB,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- =========================================================================
-- 4. OPERATIONAL AUTOMATION LOG TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.operational_automation_log (
    log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_id UUID REFERENCES public.operational_automation_rule(rule_id) ON DELETE CASCADE,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    status VARCHAR(20) NOT NULL CONSTRAINT chk_automation_status CHECK (status IN ('Pending', 'Success', 'Failed')),
    error_message TEXT,
    retry_count INTEGER NOT NULL DEFAULT 0,
    max_retries INTEGER NOT NULL DEFAULT 3,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- =========================================================================
-- 5. OPERATIONAL APPROVAL TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.operational_approval (
    approval_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    submitted_by UUID NOT NULL REFERENCES public.employee(employee_id) ON DELETE RESTRICT,
    current_approver_id UUID REFERENCES public.employee(employee_id) ON DELETE RESTRICT,
    current_level INTEGER NOT NULL DEFAULT 1,
    max_levels INTEGER NOT NULL DEFAULT 1,
    approval_chain JSONB NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Submitted' CONSTRAINT chk_approval_status CHECK (status IN ('Submitted', 'Approved', 'Rejected', 'Returned', 'Cancelled', 'Escalated')),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- =========================================================================
-- 6. OPERATIONAL APPROVAL HISTORY TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.operational_approval_history (
    approval_history_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    approval_id UUID NOT NULL REFERENCES public.operational_approval(approval_id) ON DELETE CASCADE,
    level INTEGER NOT NULL,
    approver_id UUID NOT NULL REFERENCES public.employee(employee_id) ON DELETE RESTRICT,
    action VARCHAR(50) NOT NULL CONSTRAINT chk_approval_action CHECK (action IN ('Submit', 'Approve', 'Reject', 'Return', 'Escalate', 'Cancel')),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- =========================================================================
-- 7. OPERATIONAL ESCALATION RULE TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.operational_escalation_rule (
    rule_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    trigger_status VARCHAR(50) NOT NULL,
    timeout_minutes INTEGER NOT NULL,
    escalate_to_role VARCHAR(100),
    escalate_to_manager_depth INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

-- Enable RLS on all tables
ALTER TABLE public.operational_assignment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operational_ownership ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operational_automation_rule ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operational_automation_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operational_approval ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operational_approval_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operational_escalation_rule ENABLE ROW LEVEL SECURITY;

-- Assignments Policies
DROP POLICY IF EXISTS select_operational_assignment ON public.operational_assignment;
CREATE POLICY select_operational_assignment ON public.operational_assignment FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS insert_operational_assignment ON public.operational_assignment;
CREATE POLICY insert_operational_assignment ON public.operational_assignment FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS update_operational_assignment ON public.operational_assignment;
CREATE POLICY update_operational_assignment ON public.operational_assignment FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS delete_operational_assignment ON public.operational_assignment;
CREATE POLICY delete_operational_assignment ON public.operational_assignment FOR DELETE TO authenticated USING (true);

-- Ownership Policies
DROP POLICY IF EXISTS select_operational_ownership ON public.operational_ownership;
CREATE POLICY select_operational_ownership ON public.operational_ownership FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS insert_operational_ownership ON public.operational_ownership;
CREATE POLICY insert_operational_ownership ON public.operational_ownership FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS update_operational_ownership ON public.operational_ownership;
CREATE POLICY update_operational_ownership ON public.operational_ownership FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS delete_operational_ownership ON public.operational_ownership;
CREATE POLICY delete_operational_ownership ON public.operational_ownership FOR DELETE TO authenticated USING (true);

-- Automation Rule Policies
DROP POLICY IF EXISTS select_operational_automation_rule ON public.operational_automation_rule;
CREATE POLICY select_operational_automation_rule ON public.operational_automation_rule FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS insert_operational_automation_rule ON public.operational_automation_rule;
CREATE POLICY insert_operational_automation_rule ON public.operational_automation_rule FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS update_operational_automation_rule ON public.operational_automation_rule;
CREATE POLICY update_operational_automation_rule ON public.operational_automation_rule FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS delete_operational_automation_rule ON public.operational_automation_rule;
CREATE POLICY delete_operational_automation_rule ON public.operational_automation_rule FOR DELETE TO authenticated USING (true);

-- Automation Log Policies
DROP POLICY IF EXISTS select_operational_automation_log ON public.operational_automation_log;
CREATE POLICY select_operational_automation_log ON public.operational_automation_log FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS insert_operational_automation_log ON public.operational_automation_log;
CREATE POLICY insert_operational_automation_log ON public.operational_automation_log FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS update_operational_automation_log ON public.operational_automation_log;
CREATE POLICY update_operational_automation_log ON public.operational_automation_log FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS delete_operational_automation_log ON public.operational_automation_log;
CREATE POLICY delete_operational_automation_log ON public.operational_automation_log FOR DELETE TO authenticated USING (true);

-- Approval Policies
DROP POLICY IF EXISTS select_operational_approval ON public.operational_approval;
CREATE POLICY select_operational_approval ON public.operational_approval FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS insert_operational_approval ON public.operational_approval;
CREATE POLICY insert_operational_approval ON public.operational_approval FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS update_operational_approval ON public.operational_approval;
CREATE POLICY update_operational_approval ON public.operational_approval FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS delete_operational_approval ON public.operational_approval;
CREATE POLICY delete_operational_approval ON public.operational_approval FOR DELETE TO authenticated USING (true);

-- Approval History Policies
DROP POLICY IF EXISTS select_operational_approval_history ON public.operational_approval_history;
CREATE POLICY select_operational_approval_history ON public.operational_approval_history FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS insert_operational_approval_history ON public.operational_approval_history;
CREATE POLICY insert_operational_approval_history ON public.operational_approval_history FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS update_operational_approval_history ON public.operational_approval_history;
CREATE POLICY update_operational_approval_history ON public.operational_approval_history FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS delete_operational_approval_history ON public.operational_approval_history;
CREATE POLICY delete_operational_approval_history ON public.operational_approval_history FOR DELETE TO authenticated USING (true);

-- Escalation Rule Policies
DROP POLICY IF EXISTS select_operational_escalation_rule ON public.operational_escalation_rule;
CREATE POLICY select_operational_escalation_rule ON public.operational_escalation_rule FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS insert_operational_escalation_rule ON public.operational_escalation_rule;
CREATE POLICY insert_operational_escalation_rule ON public.operational_escalation_rule FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS update_operational_escalation_rule ON public.operational_escalation_rule;
CREATE POLICY update_operational_escalation_rule ON public.operational_escalation_rule FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS delete_operational_escalation_rule ON public.operational_escalation_rule;
CREATE POLICY delete_operational_escalation_rule ON public.operational_escalation_rule FOR DELETE TO authenticated USING (true);
