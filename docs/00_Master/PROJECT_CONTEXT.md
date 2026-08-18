# El Score OS — Project Context & Onboarding Guide

Welcome to **El Score OS**, the comprehensive operational operating system for El Score Academy. This document serves as the master onboarding reference for developers and AI agents joining the team. It outlines the system architecture, coding patterns, directory structures, and core engineering philosophies.

---

## 1. Project Overview

### What is El Score OS?
El Score OS is the proprietary enterprise platform designed to manage the end-to-end business and educational operations of **El Score Academy** (an online tutoring academy). It unifies customer acquisition, commercial registrations, payment tracking, scheduling, tutoring resources, and student academic roadmaps into a single, high-performance web application.

### Vision
To create a seamless, real-time operating workspace that removes operational friction from administrative staff, tutors, and coordinators, letting them focus on delivering world-class educational guidance.

### Mission
To build an enterprise-grade, rule-driven, and highly maintainable software ecosystem that automates business validation, secures data access, and scales educational delivery without performance degradation.

### Long-Term Objective
To support thousands of concurrent students, tutors, and sales agents globally, providing automated onboarding, smart class scheduling, conversational performance insights, and programmatic billing.

---

## 2. Current Build State

The Revenue Engine currently consists of **one fully completed module**: Lead Management.

### Lead Management — ✅ Complete (2026-07-12)

Built using the strict layered architecture:

```
Client Component
      ↓
Server Action  (verifyAuth → Zod safeParse)
      ↓
Service Layer  (LeadService — business rules, multi-table orchestration)
      ↓
Repository     (LeadRepository, ParentRepository — single-table only)
      ↓
Supabase       (PostgreSQL + Storage + RLS)
```

**Capabilities shipped:**
- Lead Registry: Create, Read, Update, Delete with parent co-management and orphan-parent cleanup
- Lead Details Drawer: 11 collapsible sections, session-persistent state, sticky header
- Inline status and priority selectors with live DB writes and toast confirmation
- Notes: add, pin/unpin, search, filter, delete — JSON-serialised in `lead.remarks`
- Attachments: upload to Supabase Storage, MIME allowlist (13 types), 10 MB cap, delete
- Full-text search (recursive nested-object), status/source filters, sortable columns
- Pagination, rows-per-page, CSV export, column visibility toggle
- Bulk status update and bulk delete with ConfirmDialog guards
- Unified toast notifications — zero native `alert()` calls (18 toast sites)
- 13 Server Actions all guarded by `verifyAuth()` and Zod double-fence validation
- TypeScript compile: ✅ 0 errors — Production build: ✅ 0 warnings — QA audit: ✅ passed

### Roles & Permissions (Org OS Sprint 3) — ✅ Complete (2026-07-13)
- Implemented Roles & Permissions matrix tables, junction tables, and RBAC schemas.
- Developed AccessControlService checking employee permissions capabilities.
- Dynamic navigation filtering and action elements hiding in UI.
- Secure Server Actions with checks verify permission double-fence.

### Workforce Management (Org OS Sprint 4) — ✅ Complete (2026-07-13)
- Shipped working schedules templates, attendance policies constraints, breaks timing mechanisms, weekly availability grids, and exceptions overrides calendars.
- Implemented thin Server Actions with Zod v4 schemas, and WorkforceService backend logic.
- Shipped self check-in station cards widgets, daily registries tables, history logs feeds, and approvals reviews inbox panels.
- Integrated templates and names mapping in employee directory details views.

### Daily Operations & Task Management (Org OS Sprint 5) — ✅ Complete (2026-07-14)
- Shipped task types registries, task workflows state machines, and acting roles assignments.
- Configured check-in morning planning checklists and check-out evening logs reports.
- Delivered customized dashboards workloads interfaces for CEO, HR, Manager, and Employee screens.

### Platform Services (Org OS Sprint 6) — ✅ Complete (2026-07-14)
- Shipped notification & history (System History & Business Timeline) schemas, repositories, and platform services base.
- Shipped authenticated Server Actions gated by permission matrix lookups and Zod schemas.
- Delivered UI screens: Notification Center, Notification Details Drawer, Audit History registry, History Details Drawer (with visual JSON diffs), and Notification Preferences dashboard.
- Integrated EventBus dispatchers dynamically across all completed module mutations (Employee profile registration/exit, structure changes, RBAC security updates, workforce assignments, attendance session check-in/checkout, and operations task state transitions).

### Integration, Standards & Acceptance (Org OS Sprint 7) — ✅ Complete (2026-07-14)
- Performed end-to-end codebase audit, verifying architectural, security, database, and UI compliance.
- Resolved all architectural violations (removed rendering-loop database mutations in CEO seeding, closed service layer bypasses in task actions, and added EventBus emission on permission master modifications).
- Implemented React 19 optimistic updates in the Lead registry list for bulk actions.

### Organization OS Governance Framework (Post-Launch) — ✅ Complete (2026-07-15)
- **Password Recovery:** Created `src/app/auth/callback/route.ts` (PKCE code exchange) and `src/app/login/update-password/` page + actions. Fixed `resetEmployeePasswordAction` redirect URL.
- **CEO Immutable Protection:** Postgres triggers in `20260715135000_protect_bootstrap_ceo.sql` block archiving/deleting/role-removal/deactivation at DB level. Mirrored in `EmployeeService`, `AccessControlService`, server actions, and UI.
- **Authentication Lifecycle Audit:** Identified root cause of silent password resets — `scratch/activate_ceo.js` and `scratch/activate_hr.js` were calling `updateUserById` with hardcoded password. Fixed, audited, and guarded.
- **Scratch Script Governance Guard:** `scratch/governance_guard.js` — `assertTestAccountOnly()` blocks production user emails and calls `process.exit(1)` before any Supabase call. All scratch scripts import this module.
- **Physical Deletion Banned:** `EmployeeRepository.deleteEmployee()` and `UserAccountRepository.deleteUserAccount()` throw unconditionally. All `registerEmployee` and `initializeOrganization` rollback paths use archive-safe status updates instead.
- **Audit Trail Expansion:** 8 new `PlatformEvents` constants; login/logout/password-reset audited via EventBus in `login/actions.ts` and `update-password/actions.ts`; diff-aware `ROLE_ASSIGNED`/`ROLE_REVOKED` events; `EMPLOYEE_RESTORED`, `ASSIGNMENT_CHANGED`, `HIERARCHY_CHANGED` events.
- **DB Immutability Triggers:** `20260715144500_enforce_governance_framework.sql` — UNIQUE constraints enforce 1:1 employee↔auth mapping; triggers prevent UUID mutations and physical deletions.
- **DB Migrations Pushed:** ✅ Pushed successfully via `supabase db push` to production environment database.

### Operational Workflow Engine & Release Certification (Sprint 8) — ✅ Complete (2026-07-15)
- **Workflow Engines:** Shipped assignment, ownership, work queue, automation triggers, approvals sequentially routed, and SLA escalations.
- **UI Integrations:** Integrated Business Calendar forms,Clock Station checkpoints, approvals inbox controls, role delegation templates, health dashboards, and task assignees workload indicators.
- **E2E Audits Passed:** Auth recovery url checks fixed, employee mappings audited with 0 production failures, and official release certification (`ORGANIZATION_OS_RELEASE_CERTIFICATION.md`) created.

### Sprint 8 Polish, RC1 Audit & Production Database Purge (v1.1.0 Release Freeze) — ✅ Complete (2026-07-16)
- **Profile Settings Page:** Shipped `/dashboard/profile/settings` dynamically compiled route letting any logged-in user securely update their passwords via Supabase Auth.
- **Trigger Function Typo Fixed:** Fixed database trigger bug in `public.prevent_physical_deletion()`, correcting `employee_id` field verification in migration `20260715170000_fix_prevent_physical_deletion.sql`.
- **Production Database Purge:** Developed and executed `scratch/cleanup_test_records.js` deactivating and removing 19 mock/test employee and auth records. Confirmed exactly 5 active production accounts.
- **RC1 Quality Assurance & Bug Fixes**:
  - Joined `employee` details in the Checkout Gating Reviews dashboard widget to resolve raw UUID exposure.
  - Replaced the placeholder "Create Lead" modal from the dashboard with direct navigation to the functional Leads module page.
  - Gated the `/ui-preview` page to development environments only.
  - Verified clean Next.js build compilation with zero type errors.
- **Organization Hierarchy Adjustments:** Deactivated and deleted `Demo Head` role. Remapped `Demo Coordinator` and `Academic Coordinator` to report exclusively to `Academic Head`. Registered coordinator responsibilities.
- **Executive Director View-Only Role:** Permanent view-only `Executive Director` system role with 100% READ and 0% WRITE privileges created.
- **Dual Role Active Switching:** Intercepted permission map and verify actions checks in `permissions.ts` based on `active_role` cookie. If active role is Executive Director, enforces strict read-only mode across server actions and UI controls.
- **Complete RBAC Audit:** Removed all hardcoded role checks across views, sidebars, layouts, actions, and services to rely exclusively on capability permissions mapping.
- **Build Quality:** Confirmed 0 TypeScript compiler warnings or errors on production Next.js builds.

### Sales Module Core & Hardening (Sprint 3.1.0) — 🟡 UAT Pending (2026-07-18)
- **Alphabetical Round Robin Queue**: Implemented sequential lead auto-assignments using active counsellors, including order indicators, status toggles, and manual reset controls.
- **Parent & Student RLS Bypasses**: Resolved Supabase RLS write restrictions on parent and student updates by implementing `createAdminClient` inside `server.ts` and connecting it to repositories.
- **Role Restrictions**: Restricted Sales Counsellors from accessing Lead Management pages, directory dropdown filters, manual reassignment forms, and management reports.
- **UI & Navigation Polish**: Standardized alternative phone, timezone, and priority form bindings, and synchronized workspace selection state with search parameter URLs for history support. Added a holiday delete button and server action in the Business Calendar.

---

## 3. System Architecture Overview

El Score OS is structured as a modular monolith, separating commercial acquisition workflows from educational delivery:

```mermaid
graph TD
    subgraph Client Layer
        UI[React UI Components]
    end

    subgraph Transport Layer
        SA[Server Actions / Thin Controllers]
    end

    subgraph Business Logic Layer
        SL[Service Layer Orchestration]
    end

    subgraph Data Access Layer
        RP[Single-Table Repositories]
    end

    subgraph Database Layer
        SB[Supabase / PostgreSQL]
    end

    UI -->|1. Validate Form & Dispatch| SA
    SA -->|2. Authenticate & SafeParse Schema| SL
    SL -->|3. Coordinate Business Rules| RP
    RP -->|4. Query Single Target Table| SB
```

### Key Architectures:
1. **Revenue Engine:** Manages marketing enquiries, parent/guardian communications, qualification status, trial scheduling, academic roadmaps, and payment receipts. **Lead Management is complete and production-ready. Sales module is next.**
2. **Academic OS:** Manages class assignments, student lists, tutor matching, attendance logs, and report cards.
3. **Future Modules:** Plan for Mentor Space (tutor-student relationship reviews), Parent Portal (student progress check), and Marketing Attribution Hubs.

---

## 4. Tech Stack

- **Framework:** Next.js (App Router, React Server Components, Server Actions).
- **Language:** TypeScript (Strict compiler mode, generated Supabase types).
- **Database:** Supabase (PostgreSQL, Row-Level Security, Auth, Storage).
- **Styling:** Tailwind CSS (Theme variables mapping, glassmorphism, responsive CSS grid).
- **Validation:** Zod (Type-safe input schema checks on client and server sides).
- **Design Pattern:** Repository Pattern combined with a business Service Layer.

---

## 5. Folder Structure

Only major workspaces and configuration folders are outlined below:

```
elscore/
├── docs/                      # Core specification, rules, and schema guides
│   ├── 00_Master/             # Rules, developer guidelines, and context references
│   └── 01_Revenue_Engine/     # Module requirements, workflows, and specifications
├── src/
│   ├── app/                   # Next.js pages, layouts, and routing definitions
│   │   ├── dashboard/         # Protected dashboard workspace (Revenue, Academic)
│   │   ├── login/             # Public authentication workspace
│   │   └── ui-preview/        # Local interactive component library preview page
│   ├── components/            # Reusable UI components (DataTable, Modal, Badge, etc.)
│   ├── hooks/                 # Custom React hooks (theme hooks, drawer triggers)
│   ├── lib/                   # Utility helpers and Supabase browser/server client wrappers
│   │   ├── constants/         # Centralized constant files and enums
│   │   └── validation/        # Centralized Zod validation schemas
│   ├── repositories/          # Data Access layer (strictly single-table repositories)
│   ├── services/              # Business Logic layer (workflow orchestration services)
│   └── types/                 # TypeScript interfaces and Supabase generated schemas
```

---

## 6. Development Philosophy

1. **Enterprise-First:** Code must be written as if it is running in a mission-critical financial system. Maintain strict variable typings, detailed logging, and comprehensive transaction fallback handling.
2. **Scalability:** Every database query must query indices. Avoid bloated queries or fetching large datasets in memory.
3. **Maintainability:** Code structure must be self-explanatory. Business logic must live *only* in the designated Service layer, keeping presentation components and routing actions clean.
4. **Business-Rule Driven:** The system must strictly enforce policies defined in the `docs` folder. No changes to business rules are permitted without updating official documentation first.
5. **No Shortcuts:** Fake persistence (e.g. `localStorage` mocks), placeholder values, or loose types (`any`, `Record<string, unknown>`) are strictly forbidden. If a table doesn't exist, build schema-compliant entities or omit the logic.

---

## 7. Coding Principles

A concise summary of coding constraints (refer to docs/00_Master/AI_RULES.md for full context):

- **Keep It Simple & Pure:** Favor pure utility helpers and modular components. Keep files under 500 lines of code wherever possible.
- **Maintain Comment Integrity:** Do not remove comments, JSDoc annotations, or code strings that are unrelated to your active modifications.
- **Strict Error Boundaries:** Wrap database mutations in `try-catch` structures. Gracefully report localized error messages to UI components rather than exposing raw database exceptions.
- **Typesafe Operations:** Use only generated Supabase types (`Database['public']['Tables']['...']`). Do not manually duplicate table schema definitions in client models.

---

## 8. Database Philosophy

- **Repository Only (Rule 25):** A Repository must *only* query its own single matching table. For instance, ParentRepository.ts queries only the `parent` table.
- **No Supabase Joins:** Never use nested Supabase `.select('*, parent(*)')` relationships.
- **Manual Relationship Mapping:** Cross-table joins are orchestrated inside the **Service Layer** by making separate, single-table repository queries and merging datasets in memory.
- **Service Layer Guard:** The Service Layer coordinates permissions checks, validation schemas, and database transactions.
- **Server Actions Controllers:** Server Actions are simple controllers. They must only verify user authentication (`verifyAuth()`), validate request payloads (`safeParse`), call the Service Layer, and return results.
- **RLS Enforced:** Supabase Row-Level Security policies are active. All database operations must be routed through clients populated with authentic user headers.

---

## 9. UI Philosophy

- **Fixed Design System:** All components must match the custom color tokens and styles established in `src/app/globals.css`.
- **Curated Color Palettes:** Use deep gradients, harmonious HSL tones, dynamic glassmorphism indicators, and high contrast alert states. Plain primary colors (red, blue, green) are banned.
- **Reusable Component Library:** Use predefined core components from `src/components/ui/` (e.g. `Button`, `DataTable`, `Badge`, `Modal`, `Drawer`). Do not build ad-hoc alternatives.
- **Mobile First & Responsive:** Pages must display cleanly on all viewports, utilizing CSS grids and flexible flex layouts.
- **Accessibility:** Interactive elements must have focus indicators, accessible labels, and support keyboard navigations.

---

## 10. Development Workflow

When implementing a new feature or database module, developers must follow this step-by-step workflow:

1. **Database Schema Review:** Read the relevant database specifications from `docs/database_schema.md` or OpenAPI files.
2. **Validation Schema Definition:** Create a Zod validation schema inside `src/lib/validation/` to validate all input payloads.
3. **Repository Creation:** Build a new table-specific repository class under `src/repositories/` following the single-table rule.
4. **Service Orchestration:** Create a new business service class inside `src/services/` to coordinate validation, permissions, and multi-repository actions.
5. **Server Actions Controller:** Declare thin Server Actions to authenticate, call the validation schema, run the service method, and cache-revalidate paths.
6. **UI Integration:** Render details using existing UI components, applying standard design system colors and responsive layouts.
