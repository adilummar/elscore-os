# El Score OS — Release Notes v1.0 (Organization OS)

**Release Date:** 2026-07-14  
**Version:** 1.0.0 (Production Certified)  
**Modules:** Employee, Structure, Access Control, Workforce, Operations, Platform Services  
**Status:** 🟢 STABLE / PRODUCTION READY  

---

## 1. Executive Release Summary

El Score OS Version 1.0 delivers the complete core operational framework: **Organization OS**. This release forms the foundation for all future modules (Revenue, Academic, Finance, HR). It establishes identity verification, employment tracking, role-based security, workforce scheduling, daily operational logs, audit logging, and automated notifications.

---

## 2. Core Capabilities Shipped

*   **Employee Lifecycle Management:** Central profile registry tracking personal contact fields, onboarding details, and historical employment parameters. Implements recursive loops verification checks on reporting manager relationships.
*   **Organization Structure:** Flat organizational department and designation registries. Prevents deactivating active structural units.
*   **Access Control (RBAC):** Role-permission junction matrix mapping permissions to system capabilities. Features dynamic sidebar menu filtering and route/action capability gates.
*   **Workforce Management:** Working schedules templates, daily clock check-in break-timers, override exceptions calendars, and correction reviews inbox.
*   **Daily Operations & Task Tracking:** Task types registry, workflow status state machines (Pending, In Progress, On Hold, Completed, Verified, Closed), morning planning checklists, EOD logout logs, and customized role dashboards (CEO, HR, Manager, Employee).
*   **Platform Services:** Central Platform EventBus middleware triggering notification dispatching and history audit logging across all Sprints 1–5 operations. Detailsdrawer compares visual JSON before/after diffs.
*   **Initialization Guard:** Setup Wizard redirecting first-time login users to bootstrap their CEO profile, default departments, designations, schedules, roles, and permissions.

---

## 3. Important Architectural Fixes & Optimizations

*   **CEO Seeding Repair:** Database writes were removed from the server page load sequence. Seeding is now handled by `EmployeeService.bootstrapCeoProfile()` and executed via mounting Client Component triggers.
*   **Task Controllers Decoupling:** Bypasses in daily operations actions have been resolved. All writes now route through the Service Layer (`DailyOperationsService`) to guarantee EventBus audit trails.
*   **Permissions Audit Trail:** EventBus logging has been added to roles and permission matrix modifications.
*   **Parallel Query Optimization:** Relation fetches in `LeadService.getLeadRelations` have been parallelized using `Promise.all()`, improving details drawer loading performance.
*   **Console Noise Cleanup:** Expected bootstrap errors in `getEmployeePermissionsMap` have been demoted to warnings to keep logs clean.
*   **Optimistic UI:** React 19 `useOptimistic` hook updates have been implemented for Leads list bulk actions.

---

## 4. Deployment & Migration Instructions

1.  **Run Migrations:** Apply SQL schema migrations:
    ```bash
    npx supabase migration apply
    ```
2.  **Verify Environment:** Check `.env.local` contains correct URL, Publishable Key, and Service Role Key.
3.  **Boot System:** Run the application locally or deploy to server:
    ```bash
    npm run build
    npm run start
    ```
4.  **Onboard CEO:** Navigating to the root `/` or `/setup` will redirect the first user to the Setup Wizard to initialize the default CEO credentials and master lists.
