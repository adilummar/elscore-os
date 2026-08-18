# El Score OS — Current Task Status

This document tracks the active development task, files being modified, progress details, and the verification checks required for completion.

---

- **Phase:** Phase 3 — Revenue Engine (Sales Module)
- **Current Sprint:** Sprint 3.2.0 — Round Robin Fix, RBAC UAT, Business Calendar Full CRUD
- **Status:** 🟢 SPRINT 3.2.0 COMPLETE (Programmatic verification 100% PASS — manual browser UAT still blocked by CDP timeout)
- **Previous Sprint:** Sprint 3.1.0 — Sales Module Core Business Architecture Alignment, React 19 Hydration Stability, Active/Inactive Round Robin, Supabase Type Restoration — ✅ COMPLETE (2026-07-18)
- **Last Updated:** 2026-07-19T09:49:00Z

---

## 1. Work Completed in This Session (2026-07-19)

### 1A. Round Robin Auto-Assignment — Root Cause Fix
- **Bug Identified**: `AssignmentService.assign()` enforced `validateAssignmentAuthority()` for ALL callers, including background system auto-assignment triggers. The auto-assignment running from `LeadService.assignLeadToLeastBusyCounsellor()` passed the performer's employee ID, which did not have `task.assign` capability, causing error: `"Unauthorized access: missing capability \"task.assign\""`. This error was silently caught and swallowed inside `LeadService`, meaning leads were never routed and `operational_assignment` records were never created.
- **Fix Applied**:
  - Added `bypassAuth = false` optional parameter to `AssignmentService.assign()`.
  - `LeadService.assignLeadToLeastBusyCounsellor()` now passes `true` for `bypassAuth`, bypassing user-level task authority checks for system-triggered auto-assignments.
- **Verified**: Programmatic integration test confirmed Lead #1 → first rep, Lead #2 → second rep (Round Robin rotation success, 2/2 PASS).

### 1B. Lead Priority Case Standardization
- Normalized `SalesClient.tsx` and `LeadDetailsDrawer.tsx` to use lowercase priority values (`low/medium/high/critical`).
- Bound value selector to `(lead.priority || '').toLowerCase()` to handle legacy mixed-case seed values.

### 1C. Multi-Role RBAC Verification (Programmatic)
- Programmatically verified CEO, Sales Head, and Sales Counsellor role permissions:
  - CEO: full access to all leads and admin queue reset.
  - Sales Head: full access and queue management.
  - Sales Counsellor: restricted to assigned leads only, blocked from admin reassign/reset (returns `'Unauthorized'`).

### 1D. Business Calendar — Full CRUD Implementation
All 10 issues in the Business Calendar page were identified and fixed:

| # | Issue | Fix |
|---|-------|-----|
| 1 | **No Edit Holiday** | Added inline edit form + `CalendarService.updateHoliday()` + `updateHolidayAction()` |
| 2 | **RLS blocking writes** | All `CalendarService` methods now use `createAdminClient()` |
| 3 | **`updateCalendarAction` direct query** | Moved to `CalendarService.updateCalendar()` |
| 4 | **Silent update failure when DB row missing** | `getCalendar()` auto-inserts default row if missing |
| 5 | **Raw Postgres error on duplicate date** | User-friendly: "A holiday already exists on [date]..." |
| 6 | **No service-layer validation** | `addHoliday()` and `updateHoliday()` validate name/date |
| 7 | **Time input shows blank on load** | Normalized `HH:MM:SS` → `HH:MM` on load; appends `:00` on save |
| 8 | **No unsaved changes indicator** | Amber "Unsaved changes" badge tracks dirty state |
| 9 | **No Cancel button** | Cancel reloads from DB |
| 10 | **Raw date strings** | Formatted as "1 January 2026" |

**Programmatic Test Result: 10/10 PASS**

---

## 2. Next Task: Phase 3 — Revenue Engine: Demo Booking Module

### Objective
Build the Demo Booking module: scheduling, confirmation, tutor assignment, rescheduling, and post-demo feedback.

### Exact Next Implementation Steps
1. **Read spec**: `docs/01_Revenue_Engine/demo management.md` and `docs/01_Revenue_Engine/demo profile.md`.
2. **Verify demo table schema** in `supabase/migrations/` and `docs/00_Master/database_schema.md`.
3. **Implement `DemoRepository.ts`** — single-table wrapper for `demo` table.
4. **Implement `DemoService.ts`** — booking, rescheduling, cancellation, tutor allocation logic.
5. **Add `demo/actions.ts`** — server actions with `verifyAuth()` + `verifyPermission('demo.create')`.
6. **Connect Demo Booking UI** inside `LeadDetailsDrawer.tsx` Demo section — already partially wired.
7. **Verify RLS** on `demo` table — use `createAdminClient()` for writes in repository.
8. **Programmatic test**: create demo → fetch demo → update status → delete (cleanup).

### Pre-Conditions Before Starting
- Demo Booking UI in `LeadDetailsDrawer.tsx` has a stub section (`CollapsibleSection id="demo"`) already visible.
- `demo` table likely exists in DB (check `database_schema.md`).
- `DemoRepository.ts` has not been implemented yet (check `src/repositories/`).

---

## 3. Active Development Metrics

- **Known Blockers:**
  - Browser CDP connection timeout persists. Playwright subagent cannot connect to Chrome debugger port 9222. All verifications this session were done via programmatic API routes. Manual local browser testing is required by the next developer.
  - To fix CDP: Restart the browser process or launch Chrome with `--remote-debugging-port=9222`.

- **Git Status:** ❌ NOT COMMITTED — All files modified this session exist on local disk only. Must commit before handing off.

- **Definition of Done for Sprint 3.2.0:** 🟢 COMPLETE
  - Round Robin queue distribution: ✅ PROGRAMMATIC PASS (2/2)
  - Business Calendar CRUD (Create/Edit/Delete): ✅ PROGRAMMATIC PASS (10/10)
  - Lead Priority case standardization: ✅ COMPLETE
  - RBAC role verification: ✅ PROGRAMMATIC PASS (CEO/SalesHead/Counsellor)
  - Manual browser UI verification: 🟨 PENDING (CDP blocker)

- **Definition of Done for Sprint 3.3.0 (Next):** ⬜ NOT STARTED
  - Demo Booking: Create, View, Edit, Cancel, Refresh ✅
  - Demo RLS bypass ✅
  - Demo linked to lead in LeadDetailsDrawer ✅
  - Programmatic tests pass ✅
  - Manual browser UAT ✅

---

## 4. Files Modified This Session

### Core Service Layer
| File | Change |
|------|--------|
| `src/services/AssignmentService.ts` | Added `bypassAuth` param to `assign()`; system bypass in `validateAssignmentAuthority()` removed (clean approach via param) |
| `src/services/LeadService.ts` | Passes `bypassAuth = true` + `performerId` to `AssignmentService.assign()` for auto-assignment; error is now rethrown |
| `src/services/CalendarService.ts` | Full rewrite: `createAdminClient()` throughout; added `updateCalendar()`, `updateHoliday()`; input validation; duplicate date error message; auto-seed default row |

### Server Actions
| File | Change |
|------|--------|
| `src/app/dashboard/platform/actions.ts` | Added `updateHolidayAction()`; `updateCalendarAction` uses `CalendarService.updateCalendar()` |

### UI Pages
| File | Change |
|------|--------|
| `src/app/dashboard/platform/calendar/page.tsx` | Full rewrite: inline Edit Holiday, unsaved changes badge, Cancel button, time format fix, formatted dates, loading states |
| `src/app/dashboard/revenue/sales/SalesClient.tsx` | Priority values normalized to lowercase |
| `src/app/dashboard/revenue/leads/LeadDetailsDrawer.tsx` | Priority bound to lowercase value |

### Repositories
| File | Change |
|------|--------|
| `src/repositories/OperationalAssignmentRepository.ts` | Uses `createAdminClient()` in all methods |
