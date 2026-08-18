-- Migration: Enforce Organization OS Governance Framework
-- Date: 2026-07-15

-- 1. Ensure unique mapping constraints (1-to-1 relations)
ALTER TABLE public.user_account DROP CONSTRAINT IF EXISTS unique_user_account_employee_id;
ALTER TABLE public.user_account ADD CONSTRAINT unique_user_account_employee_id UNIQUE (employee_id);

ALTER TABLE public.user_account DROP CONSTRAINT IF EXISTS unique_user_account_user_id;
ALTER TABLE public.user_account ADD CONSTRAINT unique_user_account_user_id UNIQUE (user_id);


-- 2. Enforce Immutability of UUIDs (employee_id and user_id cannot change after creation)
CREATE OR REPLACE FUNCTION public.check_uuid_immutability()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_TABLE_NAME = 'employee' THEN
        IF OLD.employee_id IS DISTINCT FROM NEW.employee_id THEN
            RAISE EXCEPTION 'Business Validation Error: employee_id is immutable and cannot be changed.';
        END IF;
    ELSIF TG_TABLE_NAME = 'user_account' THEN
        IF OLD.user_account_id IS DISTINCT FROM NEW.user_account_id THEN
            RAISE EXCEPTION 'Business Validation Error: user_account_id is immutable and cannot be changed.';
        END IF;
        IF OLD.employee_id IS DISTINCT FROM NEW.employee_id THEN
            RAISE EXCEPTION 'Business Validation Error: employee_id link in user_account is immutable and cannot be changed.';
        END IF;
        IF OLD.user_id IS DISTINCT FROM NEW.user_id THEN
            RAISE EXCEPTION 'Business Validation Error: user_id (Auth UUID) link in user_account is immutable and cannot be changed.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_employee_immutability ON public.employee;
CREATE TRIGGER trigger_employee_immutability
BEFORE UPDATE ON public.employee
FOR EACH ROW EXECUTE FUNCTION public.check_uuid_immutability();

DROP TRIGGER IF EXISTS trigger_user_account_immutability ON public.user_account;
CREATE TRIGGER trigger_user_account_immutability
BEFORE UPDATE ON public.user_account
FOR EACH ROW EXECUTE FUNCTION public.check_uuid_immutability();


-- 3. Enforce Physical Deletion Protection (no employee or user account can be physically deleted unless in initial seed/rollback states)
CREATE OR REPLACE FUNCTION public.prevent_physical_deletion()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_TABLE_NAME = 'employee' THEN
        -- Allow deletion ONLY if status is not Confirmed/Active AND they have no history logs
        IF OLD.status IN ('Confirmed', 'Active') OR EXISTS (
            SELECT 1 FROM public.history WHERE employee_id = OLD.employee_id OR performed_by = OLD.employee_id
        ) THEN
            RAISE EXCEPTION 'Business Validation Error: Employees cannot be physically deleted. Use archiving instead.';
        END IF;
    ELSIF TG_TABLE_NAME = 'user_account' THEN
        -- Allow deletion ONLY if they have no history logs or status is not Active
        IF OLD.status = 'Active' OR EXISTS (
            SELECT 1 FROM public.history WHERE employee_id = OLD.employee_id OR performed_by = OLD.employee_id
        ) THEN
            RAISE EXCEPTION 'Business Validation Error: User accounts cannot be physically deleted. Deactivate instead.';
        END IF;
    END IF;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_prevent_employee_deletion ON public.employee;
CREATE TRIGGER trigger_prevent_employee_deletion
BEFORE DELETE ON public.employee
FOR EACH ROW EXECUTE FUNCTION public.prevent_physical_deletion();

DROP TRIGGER IF EXISTS trigger_prevent_user_account_deletion ON public.user_account;
CREATE TRIGGER trigger_prevent_user_account_deletion
BEFORE DELETE ON public.user_account
FOR EACH ROW EXECUTE FUNCTION public.prevent_physical_deletion();
