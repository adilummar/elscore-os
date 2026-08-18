# El Score OS — Official Project Roadmap

This document outlines the phased development roadmap for El Score OS. It tracks progress, modular priorities, dependencies, and business objectives across each system phase.

---

## Phase 1: Revenue Engine

### Lead Management
- **Status:** ✅ Complete
- **Completed:** 2026-07-12
- **Priority:** High
- **Dependencies:** Core Database Configuration & Supabase SDK client wrappers
- **Business Objective:** Standardize lead registration, validation, search, pagination, bulk operations, inline status/priority updates, notes, attachments, and full QA verification.
- **Delivered:**
  - Lead Registry (CRUD), Lead Details Drawer (11 sections), Inline Updates, Notes System, Attachments (MIME + size validated), Search, Filters, Sorting, Pagination, CSV Export, Bulk Actions, Unified Toasts, Sprint 2C QA Audit.

### Sales Module — Sprint 3.1.0
- **Status:** ✅ Complete
- **Completed:** 2026-07-18
- **Priority:** Medium
- **Dependencies:** Lead Management ✅, Assignment & Automation Engines ✅
- **Business Objective:** Provide workspace widgets for sales executives to track lead ownership, conversion rates, pipeline stages, and target achievements.
- **Delivered:**
  - Sales Workspace, alphabetical Round Robin queue, Active/Inactive counsellor manager settings, reports dashboard, reassignments manager, follow-ups, parent/student RLS write bypasses, URL search parameter sync, React 19 hydration fixes, TypeScript operational workflow type restoration.

### Sales Module — Sprint 3.2.0 (Round Robin Fix & Business Calendar CRUD)
- **Status:** ✅ Complete
- **Completed:** 2026-07-19
- **Priority:** High
- **Dependencies:** Sprint 3.1.0 ✅
- **Business Objective:** Fix Round Robin auto-assignment engine, verify RBAC role enforcement, implement full Business Calendar CRUD (Create/Edit/Delete/Save/Refresh).
- **Delivered:**
  - Round Robin `bypassAuth` fix in `AssignmentService.assign()` — programmatic verification 2/2 PASS.
  - `OperationalAssignmentRepository` migrated to `createAdminClient()` for RLS bypass.
  - Lead priority case standardization (lowercase) across Sales workspace and Lead drawer.
  - Business Calendar: 10 issues identified and fixed — `CalendarService` rewritten with `createAdminClient()`, `updateCalendar()`, `updateHoliday()` methods added, inline Edit Holiday UI, duplicate date user-friendly error, auto-seed default row, unsaved changes badge, Cancel button, time format normalization, formatted holiday dates. Programmatic tests: 10/10 PASS.
  - RBAC multi-role verification: CEO/Sales Head/Sales Counsellor access control programmatically verified.

### Demo
- **Status:** ⏳ Waiting
- **Priority:** High
- **Dependencies:** Lead Management ✅, Parent & Student repositories
- **Estimated Completion:** Q3 2026
- **Business Objective:** Automate demo bookings, schedule allocation, tutor assignments, coordinate rescheduling, and capture post-demo tutor recommendations.

### Admissions
- **Status:** ⏳ Waiting
- **Priority:** High
- **Dependencies:** Demo Completion, Student & Parent profiles
- **Estimated Completion:** Q3 2026
- **Business Objective:** Formalize admission entries, link registered students to confirm bookings, and manage academic handbook allocations.

### Payments
- **Status:** ⏳ Waiting
- **Priority:** High
- **Dependencies:** Admissions registry
- **Estimated Completion:** Q4 2026
- **Business Objective:** Track initial payments, full billing ledger entries, receipt uploads, transaction reference mappings, and approval states.

### Collections
- **Status:** ⬜ Not Started
- **Priority:** Medium
- **Dependencies:** Payments & Admissions profiles
- **Estimated Completion:** Q4 2026
- **Business Objective:** Monitor overdue invoice collections, instalments plans schedules, alerts generation, and commercial holds processing.

### Reports
- **Status:** ⏳ Waiting
- **Priority:** Low
- **Dependencies:** Leads ✅, Admissions, and Payments data
- **Estimated Completion:** Q1 2027
- **Business Objective:** Compile acquisition metrics, campaign performance reporting, conversion statistics, and commercial sales summaries.

### Settings
- **Status:** ⬜ Not Started
- **Priority:** Low
- **Dependencies:** Master Lookup Tables
- **Estimated Completion:** Q1 2027
- **Business Objective:** Manage metadata properties (currency constants, language mappings, grade classifications, and source metrics).

---

## Phase 2: Organization OS

### Employee & Employment Management (Sprint 1)
- **Status:** ✅ Complete
- **Completed:** 2026-07-13
- **Priority:** Critical
- **Dependencies:** None
- **Business Objective:** Establish corporate profiles, user credentials, active assignments, and reporting manager relationships dynamically.

### Organization Structure (Sprint 2)
- **Status:** ✅ Complete
- **Completed:** 2026-07-13
- **Priority:** High
- **Dependencies:** Sprint 1 Complete ✅
- **Business Objective:** Build master tables for departments and designations, enforce relational status assignments trigger, and bind active selections dynamically.

### Access Control (Sprint 3)
- **Status:** ✅ Complete
- **Completed:** 2026-07-13
- **Priority:** High
- **Dependencies:** Sprint 2 Complete ✅
- **Business Objective:** Establish role-based access control (RBAC), timesheets / schedules, daily review tasks, and event-driven logging.

### Workforce Management (Sprint 4)
- **Status:** ✅ Complete
- **Completed:** 2026-07-13 (Live DB Verification Passed: 2026-07-14)
- **Priority:** High
- **Dependencies:** Sprint 3 Complete ✅
- **Business Objective:** Establish working schedule templates, attendance policy matrices, employee checkpoint trackers, and weekly calendars overrides interfaces. Live Supabase database verified 100% PASS.

### Operations & Audit (Sprint 5)
- **Status:** ✅ Complete
- **Completed:** 2026-07-14
- **Priority:** High
- **Dependencies:** Sprint 4 Complete ✅
- **Business Objective:** Formulate system-wide operations daily workflows (check-in checklists, check-out metrics logs), dashboards, and active acting assignments.

### Platform Services (Sprint 6)
- **Status:** ✅ Complete
- **Completed:** 2026-07-14
- **Priority:** High
- **Dependencies:** Sprint 5 Complete ✅
- **Business Objective:** Establish centralized Notification and History (System History & Business Timeline) services, integrated across all Organization OS modules.

### Integration, Standards & Acceptance (Sprint 7) & RBAC Sync
- **Status:** ✅ Complete
- **Completed:** 2026-07-15
- **Priority:** High
- **Dependencies:** Sprints 1–6 Complete ✅
- **Business Objective:** Perform a complete end-to-end audit of all Organization OS codebases, resolve access control violations, standardize metadata-driven dynamic visibility gating, and certify the system type-safe.

### Governance Framework & Security Hardening (Post-Launch)
- **Status:** ✅ Complete
- **Completed:** 2026-07-15
- **Priority:** Critical
- **Dependencies:** Sprint 7 Complete ✅
- **Business Objective:** Enforce permanent, immutable business rules across authentication, employee lifecycle, CEO protection, RBAC, audit trails, deployment, and seeding. Prevent accidental or malicious data corruption through code, scripts, or deployment pipelines.
- **Delivered:**
  - Password Recovery Flow (auth callback + update-password page)
  - Bootstrap CEO immutable protection (DB triggers + service + actions + UI)
  - Authentication lifecycle audit — identified and fixed hardcoded password resets in scratch scripts
  - `scratch/governance_guard.js` — shared guard blocking production user mutations from scratch scripts
  - Physical deletion permanently blocked at `EmployeeRepository` and `UserAccountRepository` layers
  - 8 new platform audit events (login, logout, failed login, password reset, employee restored, role revoked, hierarchy changed, assignment changed)
  - Database-level UUID immutability triggers and 1:1 mapping constraints

### Operational Workflow Engine (Sprint 8)
- **Status:** ✅ Complete
- **Completed:** 2026-07-15
- **Priority:** Critical
- **Dependencies:** Post-Launch Complete ✅
- **Business Objective:** Build reusable core assignment, ownership, work queue, automation rule, multi-level approval, and SLA escalation services. Verify via E2E testing framework. Enforce frontend UI integration for all engines.
- **Delivered:**
  - Polymorphic table structure schemas (`operational_assignment`, `operational_ownership`, `operational_approval`, etc.)
  - Complete backend service layer implementing task queues, approvals, automation triggers, and SLA escalations.
  - Comprehensive E2E test verification suite (`test_workflow_engine.js` + `verify_auth_lifecycle.js`).
  - Production UI pages for Business Calendar settings, clock station checkboxes, approvals inbox, role delegation manager, and health dashboards.

### Final Polish, Hierarchy, Dual Role Switching, RC1 Audit & Release Freeze (Sprint v1.1.0)
- **Status:** ✅ Complete (Organization OS Feature Frozen & RC1 Certified)
- **Completed:** 2026-07-16
- **Priority:** Critical
- **Dependencies:** Sprint 8 Complete ✅
- **Business Objective:** Polish the v1.1 release. Adjust organization hierarchy (remove Demo Head, update reporting manager lines to Academic Head), implement permanent view-only Executive Director system role, support dual active role switching, complete a full RBAC audit, execute Release Candidate 1 (RC1) E2E production readiness check, fix UUID leaks and stubs in the dashboard, gate dev routes, purge dev data, and issue compliance reports.
- **Delivered:**
  - Deactivated/deleted `Demo Head` role and designation. Remapped coordinator reports to report exclusively to `Academic Head`.
  - Created permanent view-only `Executive Director` system role with 100% READ and 0% WRITE privileges.
  - Supported dynamic role switching (active cookies). When active role is Executive Director, server actions and UI controls enter strict read-only mode.
  - Completed comprehensive RBAC audit, ensuring zero hardcoded role checks remain.
  - Resolved UUID exposure in the Checkout Gating Reviews dashboard widget.
  - Replaced the placeholder dashboard Create Lead modal with direct navigation to the functional Leads module page.
  - Gated the `/ui-preview` page to development environments only.
  - Performed manual dashboard widgets verification, login/logout lifecycle tests, and purged all dev/mock data.
  - Shipped 15 compliance reports and certified Organization OS permanently frozen under version v1.1.0.



## Phase 3: Academic OS

### Tutors
- **Status:** ⬜ Not Started
- **Priority:** High
- **Dependencies:** Admissions Module
- **Estimated Completion:** Q1 2027
- **Business Objective:** Onboard tutors, track subject specialties, log teaching preferences, and manage hourly workload states.

### Classes
- **Status:** ⬜ Not Started
- **Priority:** High
- **Dependencies:** Tutors & Admissions
- **Estimated Completion:** Q1 2027
- **Business Objective:** Allocate students to classrooms, schedule weekly slots, and assign active tutors to scheduled sessions.

### Attendance
- **Status:** ⬜ Not Started
- **Priority:** High
- **Dependencies:** Classes Module
- **Estimated Completion:** Q2 2027
- **Business Objective:** Log tutor and student check-ins, record class completions, track cancellations, and coordinate makeup class allocations.

### Homework
- **Status:** ⬜ Not Started
- **Priority:** Medium
- **Dependencies:** Classes Module
- **Estimated Completion:** Q2 2027
- **Business Objective:** Assign weekly curriculum review worksheets, track student submission dates, and record tutor grading remarks.

### Roadmaps
- **Status:** ⬜ Not Started
- **Priority:** Medium
- **Dependencies:** Demo & Student profiles
- **Estimated Completion:** Q2 2027
- **Business Objective:** Maintain individualized curriculum progression roadmaps, tracking weekly milestone accomplishments.

### Performance
- **Status:** ⬜ Not Started
- **Priority:** Low
- **Dependencies:** Attendance & Homework
- **Estimated Completion:** Q3 2027
- **Business Objective:** Standardize monthly progress report cards, highlighting strengths, weaknesses, and academic suggestions.

---

## Phase 4: Finance
- **Status:** ⬜ Not Started
- **Priority:** Medium
- **Dependencies:** Payments & Collections Modules
- **Estimated Completion:** Q3 2027
- **Business Objective:** Automate tutor payroll payouts mapping, record administrative expenses, track net margins, and generate profit/loss reports.

---

## Phase 5: HR
- **Status:** ⬜ Not Started
- **Priority:** Low
- **Dependencies:** Tutors & Staff databases
- **Estimated Completion:** Q4 2027
- **Business Objective:** Manage employee profiles, contracts verification, timesheet logs, and performance evaluation metrics.

---

## Phase 6: Communication
- **Status:** ⬜ Not Started
- **Priority:** Medium
- **Dependencies:** Parent & Student profiles
- **Estimated Completion:** Q4 2027
- **Business Objective:** Integrate unified communication portals (WhatsApp API mappings, automated email summaries, and parent notification centers).

---

## Phase 7: Automation
- **Status:** ⬜ Not Started
- **Priority:** Medium
- **Dependencies:** Classes, Payments, and Attendance modules
- **Estimated Completion:** Q1 2028
- **Business Objective:** Automate operational loops (such as class suspensions on payment defaults, and automated class renewal prompts when 3 sessions remain).

---

## Phase 8: Analytics
- **Status:** ⬜ Not Started
- **Priority:** Low
- **Dependencies:** All Core System Database Layers
- **Estimated Completion:** Q2 2028
- **Business Objective:** Power interactive charts, cohort analysis dashboards, operational efficiency tracking, and AI-driven growth forecasting.
