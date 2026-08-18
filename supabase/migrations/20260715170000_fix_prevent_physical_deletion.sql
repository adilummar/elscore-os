-- Migration: Fix prevent_physical_deletion trigger function typo
-- Date: 2026-07-15

CREATE OR REPLACE FUNCTION public.prevent_physical_deletion()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_TABLE_NAME = 'employee' THEN
        -- Allow deletion ONLY if status is not Confirmed/Active AND they have no history logs where they performed the action
        IF OLD.status IN ('Confirmed', 'Active') OR EXISTS (
            SELECT 1 FROM public.history WHERE performed_by = OLD.employee_id
        ) THEN
            RAISE EXCEPTION 'Business Validation Error: Employees cannot be physically deleted. Use archiving instead.';
        END IF;
    ELSIF TG_TABLE_NAME = 'user_account' THEN
        -- Allow deletion ONLY if status is not Active AND they have no history logs
        IF OLD.status = 'Active' OR EXISTS (
            SELECT 1 FROM public.history WHERE performed_by = OLD.employee_id
        ) THEN
            RAISE EXCEPTION 'Business Validation Error: User accounts cannot be physically deleted. Deactivate instead.';
        END IF;
    END IF;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;
