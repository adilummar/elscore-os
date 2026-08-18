# El Score OS — Technical Debt & Known Issues

This document tracks technical debt, architecture gaps, and unresolved issues. It serves as the single source of truth for planning refactoring tasks.

---

## 1. Critical Issues

No known critical issues.

---

## 2. High Priority Issues

### Pending Database Migrations — Must Apply Before Production Deployment
- **Status:** ✅ **RESOLVED** — Audited all migrations to be idempotent and pushed successfully via `npx supabase db push` to the database cluster.
- **Resolved:** 2026-07-15

### Unseeded Database Permissions & Missing Sidebar Gating (RBAC Gaps)
- **Description:** System permissions such as `department.view`, `designation.view`, `hr.roles`, `attendance.view`, and `daily_operations.view` were missing from the `permission` table. The sidebar was hiding these views for the CEO. Additionally, `/dashboard/revenue/leads` was visible to unauthorized users.
- **Status:** ✅ **RESOLVED** — Seeded missing permissions, mapped them to CEO, HR, and Academic Head roles. Updated layout visibility. Verified E2E with all four roles.
- **Resolved:** 2026-07-15

### Round Robin Auto-Assignment — `task.assign` Authorization Blocker
- **Description:** `AssignmentService.assign()` called `validateAssignmentAuthority()` for ALL callers including automated background workflows. When `LeadService.assignLeadToLeastBusyCounsellor()` triggered auto-assignment, the performer employee ID did not have `task.assign` capability in the database, causing the error `"Unauthorized access: missing capability task.assign"`. This was silently caught inside a `try/catch` in `LeadService`, causing all auto-assignments to be silently skipped — `operational_assignment` records were never created, and the Round Robin counter was never updated.
- **Status:** ✅ **RESOLVED** — Added `bypassAuth = false` optional parameter to `AssignmentService.assign()`. `LeadService.assignLeadToLeastBusyCounsellor()` passes `bypassAuth = true` for system-triggered background assignments. Programmatic test: 2/2 PASS.
- **Resolved:** 2026-07-19

### Business Calendar — RLS Write Blocks & Missing Features
- **Description:** `CalendarService.ts` used `createClient()` (user-level RLS) for all operations, causing writes to fail silently. Additionally, there was no Edit Holiday capability, no input validation at the service layer, a silent failure when the `business_calendar` DB row was missing, and a raw Postgres error message on duplicate holiday dates.
- **Status:** ✅ **RESOLVED** — `CalendarService` rewritten with `createAdminClient()` throughout. `updateCalendar()` and `updateHoliday()` methods added. Input validation added. Auto-seed of default row when missing. User-friendly duplicate date error message. Programmatic test: 10/10 PASS.
- **Resolved:** 2026-07-19

---

## 3. Medium Priority Issues

### Browser Host CDP Connection Timeout
- **Description:** Playwright browser subagent is unable to connect to the Chrome debugger interface on port `9222`, resulting in connection timeouts (`CDP timeout 30000ms exceeded`). This has persisted across multiple sessions.
- **Affected Workflows:** Automated browser UAT tests cannot execute. All verifications for Sprint 3.1.0 and 3.2.0 were completed programmatically via API routes.
- **Recommended Fix:** Restart the browser process. Launch Google Chrome manually with `--remote-debugging-port=9222 --headless` in the background before running browser automation actions.
- **Impact:** Manual browser UAT for Business Calendar UI, Round Robin UI, and Lead Priority UI is pending. Programmatic tests confirm correctness; visual UI verification outstanding.
- **Status:** 🟨 Pending local runner environment restart.
- **Owner:** Platform Team
- **Last Updated:** 2026-07-19

### Missing Real-Time Database Channel Subscriptions
- **Description:** Database changes made by other concurrent sales or administrative staff do not synchronize with the active client table view in real-time. Users must manually refresh to see changes made by colleagues.
- **Affected Files:**
  - `src/app/dashboard/revenue/leads/page.tsx`
  - `src/app/dashboard/revenue/leads/LeadListClient.tsx`
- **Impact:** Risk of editing stale lead data or double-handling the same lead across multiple sessions.
- **Recommended Fix:** Establish a real-time subscription channel using Supabase `.channel('table-db-changes')` inside `LeadListClient.tsx` to hook data mutations directly to client state triggers.
- **Status:** 🟨 Pending Implementation
- **Owner:** Backend Team
- **Last Updated:** 2026-07-12

### Missing Automation & SLA Rules Configuration UI
- **Description:** Currently, webhook automation rules and SLA breach thresholds can only be seeded directly via database scripts. There is no visual form creator for non-technical managers to edit these configurations.
- **Impact:** Administrative staff must ask engineering teams to adjust escalation time limits or rule-trigger pairs.
- **Recommended Fix:** Implement standard settings forms for Webhook/Automation trigger mapping and SLA threshold variables.
- **Status:** 🟨 Backend Complete / UI Pending
- **Owner:** Frontend Team
- **Last Updated:** 2026-07-15

---

## 4. Low Priority Issues

### Sequential Promise Awaits (Performance Optimization)
- **Description:** Independent database queries inside `LeadService.ts` were executing sequentially instead of concurrently.
- **Affected Files:**
  - `src/services/LeadService.ts` — students, demos, and admissions fetched in sequence inside `getLeadRelations`
- **Status:** ✅ **RESOLVED** — Wrapped independent repository calls in `Promise.all()` inside `getLeadRelations` during Sprint 7 production certification.
- **Resolved:** 2026-07-14

---

## 5. Architectural & Technical Debt Issues

### Hardcoded Fallback CEO UUID
- **Description:** `LeadService.ts` line 77 uses a hardcoded fallback CEO UUID (`'a5879a9c-0c15-46f9-8d76-c0c5b36bd63b'`) if the lead creator performer ID is absent.
- **Impact:** System relies on a hardcoded seed value. If seed IDs change, lead assignment creation logs will crash or reference an invalid profile ID.
- **Recommended Fix:** Retrieve the current system manager or standard system worker ID dynamically, or throw an explicit audit error if `performerId` is not provided.
- **Status:** 🟨 Pending
- **Owner:** Backend Team
- **Last Updated:** 2026-07-19

### Repository Pattern Bypass (Rule 25 Violation)
- **Description:** `SalesService.ts` queries the `demo`, `admission`, and `payment` tables directly using the raw Supabase JS client (`supabase.from(...)`) rather than routing through their respective repositories.
- **Impact:** Breaks structural layout compliance standards (one table = one repository).
- **Recommended Fix:** Refactor query calls to route through `DemoRepository`, `AdmissionRepository`, and `PaymentRepository` wrappers.
- **Status:** 🟨 Refactor Pending — Will be partially addressed when `DemoRepository.ts` is built in Sprint 3.3.0.
- **Owner:** Backend Team
- **Last Updated:** 2026-07-19

### Business Calendar — No DB-Level Constraint on Holiday Name
- **Description:** The `business_holiday` table has a unique constraint on `holiday_date` but no `NOT NULL` or `CHECK` constraint on `name`. An empty string can be inserted at the database level; the guard is currently only at the service layer (`CalendarService.addHoliday()` and `updateHoliday()`).
- **Impact:** Low — protection exists at the service layer. Only bypassing the service would expose this.
- **Recommended Fix:** Add a database-level `CHECK (name <> '')` constraint on `business_holiday.name` in a future migration.
- **Status:** 🟨 Low Priority — Service-level protection in place.
- **Owner:** Backend Team
- **Last Updated:** 2026-07-19
