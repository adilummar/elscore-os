-- Migration: Protect Bootstrap CEO Immutability
-- Date: 2026-07-15

CREATE OR REPLACE FUNCTION public.check_bootstrap_ceo_protection()
RETURNS TRIGGER AS $$
DECLARE
    ceo_id UUID;
BEGIN
    SELECT initialized_by INTO ceo_id FROM public.org_initialization LIMIT 1;
    
    IF ceo_id IS NULL THEN
        IF TG_OP = 'DELETE' THEN
            RETURN OLD;
        ELSE
            RETURN NEW;
        END IF;
    END IF;
    
    -- Table: employee
    IF TG_TABLE_NAME = 'employee' THEN
        IF TG_OP = 'DELETE' THEN
            IF OLD.employee_id = ceo_id THEN
                RAISE EXCEPTION 'Business Validation Error: The bootstrap CEO profile cannot be deleted.';
            END IF;
            RETURN OLD;
        END IF;
        
        IF TG_OP = 'UPDATE' THEN
            IF OLD.employee_id = ceo_id THEN
                IF NEW.status IS DISTINCT FROM 'Active' THEN
                    RAISE EXCEPTION 'Business Validation Error: The bootstrap CEO profile status must remain Active.';
                END IF;
            END IF;
            RETURN NEW;
        END IF;
    END IF;

    -- Table: user_account
    IF TG_TABLE_NAME = 'user_account' THEN
        IF TG_OP = 'DELETE' THEN
            IF OLD.employee_id = ceo_id THEN
                RAISE EXCEPTION 'Business Validation Error: The bootstrap CEO user account cannot be deleted.';
            END IF;
            RETURN OLD;
        END IF;
        
        IF TG_OP = 'UPDATE' THEN
            IF OLD.employee_id = ceo_id THEN
                IF NEW.status IS DISTINCT FROM 'Active' THEN
                    RAISE EXCEPTION 'Business Validation Error: The bootstrap CEO user account cannot be deactivated.';
                END IF;
            END IF;
            RETURN NEW;
        END IF;
    END IF;

    -- Table: employee_role
    IF TG_TABLE_NAME = 'employee_role' THEN
        IF TG_OP = 'DELETE' THEN
            IF OLD.employee_id = ceo_id THEN
                IF OLD.is_primary = TRUE AND EXISTS (
                    SELECT 1 FROM public.role r WHERE r.role_id = OLD.role_id AND r.name = 'CEO'
                ) THEN
                    RAISE EXCEPTION 'Business Validation Error: The primary CEO role cannot be removed from the bootstrap CEO.';
                END IF;
            END IF;
            RETURN OLD;
        END IF;
        
        IF TG_OP = 'UPDATE' THEN
            IF OLD.employee_id = ceo_id THEN
                IF OLD.is_primary = TRUE AND NEW.is_primary = FALSE AND EXISTS (
                    SELECT 1 FROM public.role r WHERE r.role_id = OLD.role_id AND r.name = 'CEO'
                ) THEN
                    RAISE EXCEPTION 'Business Validation Error: The primary CEO role cannot be removed from the bootstrap CEO.';
                END IF;
            END IF;
            RETURN NEW;
        END IF;
    END IF;

    -- Table: employment_assignment
    IF TG_TABLE_NAME = 'employment_assignment' THEN
        IF TG_OP = 'DELETE' THEN
            IF OLD.employee_id = ceo_id AND OLD.is_active = TRUE THEN
                IF (SELECT COUNT(*) FROM public.employment_assignment WHERE employee_id = ceo_id AND is_active = TRUE) <= 1 THEN
                    RAISE EXCEPTION 'Business Validation Error: The last active employment assignment for the bootstrap CEO cannot be removed.';
                END IF;
            END IF;
            RETURN OLD;
        END IF;

        IF TG_OP = 'UPDATE' THEN
            IF OLD.employee_id = ceo_id AND OLD.is_active = TRUE AND NEW.is_active = FALSE THEN
                IF (SELECT COUNT(*) FROM public.employment_assignment WHERE employee_id = ceo_id AND is_active = TRUE) <= 1 THEN
                    RAISE EXCEPTION 'Business Validation Error: The last active employment assignment for the bootstrap CEO cannot be deactivated.';
                END IF;
            END IF;
            RETURN NEW;
        END IF;
    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Bind Triggers
DROP TRIGGER IF EXISTS trigger_protect_ceo_employee ON public.employee;
CREATE TRIGGER trigger_protect_ceo_employee
BEFORE UPDATE OR DELETE ON public.employee
FOR EACH ROW EXECUTE FUNCTION public.check_bootstrap_ceo_protection();

DROP TRIGGER IF EXISTS trigger_protect_ceo_user_account ON public.user_account;
CREATE TRIGGER trigger_protect_ceo_user_account
BEFORE UPDATE OR DELETE ON public.user_account
FOR EACH ROW EXECUTE FUNCTION public.check_bootstrap_ceo_protection();

DROP TRIGGER IF EXISTS trigger_protect_ceo_employee_role ON public.employee_role;
CREATE TRIGGER trigger_protect_ceo_employee_role
BEFORE UPDATE OR DELETE ON public.employee_role
FOR EACH ROW EXECUTE FUNCTION public.check_bootstrap_ceo_protection();

DROP TRIGGER IF EXISTS trigger_protect_ceo_employment_assignment ON public.employment_assignment;
CREATE TRIGGER trigger_protect_ceo_employment_assignment
BEFORE UPDATE OR DELETE ON public.employment_assignment
FOR EACH ROW EXECUTE FUNCTION public.check_bootstrap_ceo_protection();
