-- Migration: Fix Identity Binding — Allow NULL → UUID on user_account.user_id
-- Date: 2026-07-28
--
-- Problem: The check_uuid_immutability trigger uses:
--   IF OLD.user_id IS DISTINCT FROM NEW.user_id THEN RAISE EXCEPTION ...
--
-- In PostgreSQL, NULL IS DISTINCT FROM 'some-uuid' evaluates to TRUE.
-- This caused the trigger to fire on the very first identity binding
-- (NULL → UUID), blocking legitimate first-time provisioning.
--
-- Fix: Only raise the exception when OLD.user_id IS NOT NULL.
-- This preserves full immutability for already-bound identities
-- while permitting the one-time initial binding (NULL → UUID).
--
-- Business Rule After This Migration:
--   NULL  →  Valid Auth UUID   : ALLOWED (one-time identity binding)
--   UUID  →  Different UUID    : PERMANENTLY REJECTED
--   UUID  →  NULL              : PERMANENTLY REJECTED
--   UUID  →  Same UUID         : No change detected, allowed

CREATE OR REPLACE FUNCTION public.check_uuid_immutability()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_TABLE_NAME = 'employee' THEN
        IF OLD.employee_id IS DISTINCT FROM NEW.employee_id THEN
            RAISE EXCEPTION 'Governance Error: employee_id is immutable and cannot be changed.';
        END IF;

    ELSIF TG_TABLE_NAME = 'user_account' THEN
        IF OLD.user_account_id IS DISTINCT FROM NEW.user_account_id THEN
            RAISE EXCEPTION 'Governance Error: user_account_id is immutable and cannot be changed.';
        END IF;

        IF OLD.employee_id IS DISTINCT FROM NEW.employee_id THEN
            RAISE EXCEPTION 'Governance Error: employee_id link in user_account is immutable and cannot be changed.';
        END IF;

        -- KEY FIX: Only block user_id changes when the identity has already been bound.
        -- Allow NULL → UUID (first-time identity binding).
        -- Permanently reject UUID → UUID (rebinding) and UUID → NULL (unlinking).
        IF OLD.user_id IS NOT NULL AND OLD.user_id IS DISTINCT FROM NEW.user_id THEN
            RAISE EXCEPTION 'Governance Error: user_id (Auth UUID) is immutable once bound. Identity rebinding is permanently prohibited.';
        END IF;

        -- Also reject NULL → NULL → deliberate unset after binding would leave user_id NULL.
        -- Covered by the above: if OLD.user_id IS NULL, condition is skipped → NULL stays NULL
        -- until IdentityBindingService performs the one-time binding.
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers are already in place from the previous migration.
-- No DROP/CREATE TRIGGER needed — the function replacement is sufficient.
-- Both triggers (trigger_employee_immutability, trigger_user_account_immutability)
-- already reference this function by name.
