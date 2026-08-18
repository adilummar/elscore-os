# El Score OS — System Governance Constitution

> **Status:** APPROVED & MANDATORY  
> **Scope:** Platform-Wide (All Modules)  
> **Enforcement:** Database Triggers, Service Layer, Server Actions, UI Gating, and CI/CD Pipelines  

---

## 1. System Philosophy

### Purpose
El Score OS is the core operating system of El Score Academy. This constitution defines the permanent architectural, data, access, security, and operational boundaries of the platform.

### Core Principles
1. **Rule-Driven Integrity:** System behavior must be strictly governed by defined policies. Code changes must align with this document.
2. **Auditability:** Every mutation, login, and authorization event must produce an immutable history trail.
3. **Decoupled Architecture:** Follow a strict modular structure separating transport, business orchestration, data access, and physical storage layers.
4. **Data Durability:** Critical operational history must never be physically deleted.

---

## 2. Identity Governance

### Employee Identity Rules
- **One Employee ↔ One Auth Account:** Every employee profile must link to exactly one Supabase Auth UUID.
- **Permanent Identifiers:** Both the `employee_id` (UUID) and the auto-generated `employee_no` (e.g. `EMP-10001`) are immutable once created.

### Authentication & Account Lifecycle
- **Unified Auth:** All credentials must reside in Supabase Auth.
- **Activation State:** Employee records must match the `user_account.status`.
- **Soft Exit Only:** Terminated or resigned employees are marked `status = 'Archived'` and `user_account.status = 'Inactive'`. Hard deletion is prohibited.
- **Login Block:** Any account not marked `Active` in `user_account` must be rejected immediately upon authentication.

### Password Lifecycle
- **Forgot Password Flow:** Recovery resets must go through the PKCE route: `/auth/callback?next=/login/update-password`.
- **No Script Resets:** Scratch or development scripts are prohibited from updating passwords of production users.

### Bootstrap CEO Rules
- **Immutability:** The organization owner created during wizard initialization is protected.
- **Trigger Restrictions:** Database triggers reject any action that attempts to:
  - Archive, delete, or deactivate the CEO.
  - Remove the primary CEO role.
  - Delete or unlink the bootstrap CEO's `org_initialization` record.
  - End or remove the CEO's active employment assignment.

---

## 3. Organization Governance

### Departments & Designations
- **Flat Structure:** Departments (Sales, Academic, HR, Finance, Marketing, Operations) operate horizontally. Nesting of departments is prohibited.
- **Relational Integrity:** A department or designation cannot be marked `Inactive` or `Archived` if any active employees are mapped to it.

### Hierarchy & Reporting Relationships
- **Reporting manager:** Every employee (except the CEO) must have exactly one active immediate reporting manager.
- **Loop Prevention:** Recursive PostgreSQL checks block any manager assignments that create reporting loops.

---

## 4. RBAC Governance

### Permission Philosophy
- **Capability Gating:** Access control must evaluate granular capabilities (e.g. `lead.view`, `hr.roles`) rather than role name strings.
- **Inheritance:** Permissions map to Roles, and Roles map to Employees via junction mappings.
- **Permission Matrix:** Role capability mappings can only be edited by authorized users through the dashboard.

---

## 5. Assignment Governance

### Assignment Principles & SLA
- **Every Object Supports Assignment:** Assignments map polymorphic keys (`entity_type`, `entity_id`) to track state.
- **Active Assignment Uniqueness:** Only one active assignment (`status IN ('Assigned', 'Accepted', 'Escalated')`) can exist per object.
- **SLA Enforcement:** Every assignment must contain an `sla_due_at` timestamp. Overdue items trigger notifications and escalations.

### Assignment Authority
- **CEO Override:** The CEO can override and reassign any operational object across all departments.
- **Department Boundaries:** Department heads can assign tasks and objects only within their own reporting hierarchy.

---

## 6. Workflow Governance

### State Transitions
- **Explicit Transitions:** Object statuses must transition sequentially through designated states (e.g. `Pending` -> `In Progress` -> `Completed` -> `Closed`).
- **Validation Constraints:** Status updates (e.g., Hold, Cancel) require mandatory text remarks explaining the transition reason.

---

## 7. Task Governance

### Task Lifecycle
- **Task Types:** Department-level categories (e.g. Sales Follow-up) govern tasks.
- **State Machine:** Tasks must follow: `Pending` -> `In Progress` -> `On Hold` / `Completed` -> `Verified` -> `Closed`. Closed tasks are immutable.

---

## 8. Approval Governance

### Approval Chains
- **Multi-Level Routing:** Approval workflows must go through sequential levels defined in the `approval_chain` array.
- **Audit:** Actions (`Approve`, `Reject`, `Return`, `Cancel`) write immutable entries to `operational_approval_history`.

---

## 9. Automation Governance

### Trigger-Condition-Action
- **Event-Driven Actions:** Automation rules run downstream actions based on events (e.g., `Employee Created` triggers `Issue Onboarding Checklist`).
- **Failure Logs:** Failures write logs with retry counts to `operational_automation_log`.

---

## 10. Notification Governance

### Central Dispatcher
- **Audited Delivery:** Notifications must use `PlatformService` to record events and map recipients.
- **Read Checks:** Recipients toggle read status without physical record deletions.

---

## 11. Audit Governance

### Event Auditing
- **Central EventBus:** Operations emit events (`PlatformEvents`) to the `history` table.
- **Immutable Log:** `history` table triggers block `UPDATE` and `DELETE` queries, making the audit trail read-only.

---

## 12. Data Governance

### Relational Rules
- **No Cascade Deletes:** Primary records (e.g. Employee) cannot be cascade-deleted. Hard deletes are disabled at the repository layer.
- **UUID Keys:** All entity IDs must use cryptographically secure UUID version 4 keys.

---

## 13. Security Governance

### Layered Defense
- **Thin Actions:** Server actions only authenticate, validate inputs via Zod, and delegate to the Service Layer.
- **Service Layer Gate:** The Service Layer enforces Zod validation, checks active permission maps, and runs business rules.
- **Repository Isolation (Rule 25):** Repositories query exactly one table. Cross-table joins are prohibited in repositories.
- **Scratch Safety:** Scripts in `/scratch` must import `governance_guard.js` to block actions on production auth emails.

---

## 14. UI Governance

### Design Standards
- **Unified UX:** All UI pages must support loading skeletons, empty states, error boundaries, and success notifications using the design system tokens.

---

## 15. Reporting Governance

### Dynamic Dashboards
- **No Hardcoding:** Dashboards compile widget layouts, quick actions, and data counts dynamically by querying the performer's permissions map.

---

## 16. Development Governance

### Definition of Done
- **TypeScript:** `tsc --noEmit` compiles with 0 errors.
- **Builds:** Next.js build runs cleanly without warning alerts.
- **Format:** Strict adherence to folder structure and name casing conventions.

---

## 17. Business Rule Catalogue

### BR-001: Physical Deletion Block
- **Purpose:** Prevent permanent loss of business history.
- **Rule:** Direct deletions on `employee` and `user_account` are rejected by Postgres triggers and throw Governance Errors in repositories.
- **Affected Modules:** Organization OS, HR.
- **Exception:** Fresh auth accounts deleted during registration transaction rollbacks.

### BR-002: Bootstrap CEO Protection
- **Purpose:** Ensure the organization owner cannot be deactivated or removed.
- **Rule:** Triggers block updates to the CEO's active status, assignments, or roles.
- **Affected Modules:** Organization OS, HR, Access Control.
- **Exception:** Future ownership-transfer workflow.

### BR-003: Double-Fence Input Validation
- **Purpose:** Avoid invalid payload writes.
- **Rule:** Input data must pass Zod schema parsing on the client UI and re-validation inside Server Actions.
- **Affected Modules:** All.
- **Exception:** None.

---

## 18. Future Expansion Rules

Any new modules (Sales, Demo, Admissions, Academic, Finance, Support, Tutors) must integrate with:
1. **Assignment Engine:** Map assignments polymorphically to `operational_assignment`.
2. **Ownership Engine:** Register active owners to `operational_ownership`.
3. **Audit Trail:** Log timelines and events via the central `EventBus`.
4. **Permissions Gating:** Enforce capability checks using `verifyPermission()`.
