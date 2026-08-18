# El Score OS — Project Handoff Guide

This document allows any developer or AI agent joining the team to understand the system state and continue work immediately.

---

## 1. Project Status Summary

- **Current Status:** 🟢 RBAC Gaps Standardized & Gated (Sprint 7 Complete)
- **Current Branch:** `main` (active workspace root)
- **Current Phase:** Phase 2 (Sales Module & Organization OS Sprints)
- **Current Module:** Organization OS Sprints (Acceptance & Integration Sync Complete)

---

## 2. Completed Work

- **Database Restoration (Sprint 1-5 Tables):** Successfully restored missing tables (`temporary_acting_assignment`, `task`, `task_type`), foreign keys, constraints, and indexes. Enabled RLS and seeded default task management permissions (`task.*`).
- **Standardized Navigation & Sidebar Gating:** Refactored `layout.tsx` to dynamically filter sidebar navigation groups and links via `permissionsMap` checks instead of active role name switches.
- **Decoupled Dashboard Widgets:** Refactored `KpiCards`, `MyWorkWidget`, `ChartWidget`, `QuickActions`, `QuickLinks`, `ActivityFeed`, and `ScheduleWidget` to utilize `permissionsMap` rather than the `role` enum string. Mapped custom SVGs in `ChartWidget` to capability trends.
- **E2E Role Verification:** Checked CEO, HR, Academic Head, and Sales Counsellor dashboards and layouts using E2E browser subagents on localhost, validating visibility and authorization rules.
- **Strict Type-Safety:** Verified `npx tsc --noEmit` and production builds compile with **0 errors**.

---

## 3. Architecture Decisions

- **Presentation Layer:** Next.js Client Components (RSC wrappers).
- **Controller Layer:** Server Actions verifying token authorizations (`verifyAuth()`), permissions (`verifyPermission()`), validating request schemas (`zod`), and caching (`revalidatePath`).
- **Service Layer:** Service classes orchestrating calculations, transaction rollback steps, and EventBus platform emissions.
- **Data Access Layer:** Repositories querying exactly one database table (Rule 25 compliant). Cross-table joining occurs in the Service Layer using separate queries mapped in-memory.

---

## 4. Important Rules
- **Rule 25 Compliance:** A Repository must only select/insert/update on its own single target table.
- **Security Check:** All database mutation Server Actions must run `verifyPermission()`.
- **Validation:** All inputs must pass Zod schema parses.
- **Aesthetic Guidelines:** Use existing components in `src/components/ui/` with custom colors variables. Native browser dialogs (`window.confirm()`) are strictly banned.

---

## 5. Next Steps & Technical Debt

### Pending Tasks
- **Pre-production Deployment Verification:** Run validation checks against Vercel pre-production pipelines.
- **System Hardening:** Audit database performance and trigger constraints under load.
- **Sales Module Development:** Implement database migrations, validation schemas, repositories, service calculations, Server Actions controllers, and pipeline dashboard widgets for the Sales team.

### Files Modified During this Session
- `src/app/dashboard/DashboardClient.tsx`
- `src/app/dashboard/layout.tsx`
- `src/app/dashboard/page.tsx`
- `src/app/dashboard/org/roles/actions.ts`
- `src/app/dashboard/revenue/leads/actions.ts`
- `src/app/dashboard/revenue/leads/page.tsx`
- `src/app/dashboard/platform/history/page.tsx`
- `src/app/dashboard/platform/notifications/page.tsx`
- Gated Coming Soon pages (`revenue/*`, `academic/*`)
- `src/components/dashboard/DashboardState.ts`
- `src/components/dashboard/KpiCards.tsx`
- `src/components/dashboard/MyWorkWidget.tsx`
- `src/components/dashboard/ChartWidget.tsx`
- `src/components/dashboard/QuickActions.tsx`
- `src/components/dashboard/QuickLinks.tsx`
- `src/components/dashboard/ActivityFeed.tsx`
- `src/components/dashboard/ScheduleWidget.tsx`
- `docs/00_Master/CURRENT_PROGRESS.md`
- `docs/00_Master/CURRENT_TASK.md`
- `docs/00_Master/ROADMAP.md`
- `docs/00_Master/CHANGELOG.md`
- `docs/00_Master/HANDOFF.md`
- `walkthrough.md`

### Next Recommended Task
- **Pre-production Deployment** — Deploy and test the standardized dynamic RBAC on the Vercel pre-production environment.


---

## 6. Required Reading Order

For onboarding context, read these documents in the following order:

1. [PROJECT_CONTEXT.md](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/docs/00_Master/PROJECT_CONTEXT.md) – Project overview, stacking specifications, and folder maps.
2. [AI_RULES.md](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/docs/00_Master/AI_RULES.md) – Strict coding constraints and database query restrictions.
3. [Development_Standards.md](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/docs/00_Master/Development_Standards.md) – Component structures, naming conventions, and conventional git standards.
4. [CURRENT_PROGRESS.md](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/docs/00_Master/CURRENT_PROGRESS.md) – Implementation checkpoints checklist tracker.
5. [CURRENT_TASK.md](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/docs/00_Master/CURRENT_TASK.md) – Current sprint parameters and active metrics.
6. [HANDOFF.md](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/docs/00_Master/HANDOFF.md) – Ongoing branch handoff specifications.
7. [implementation_plan.md](file:///C:/Users/hp/.gemini/antigravity-ide/brain/5bad5231-6e29-4427-94b1-1303c202e51a/implementation_plan.md) – Discovered RBAC details and restoration steps.

---

*Note: The developer completing any significant session must update the contents of this document to keep details factual and current.*

