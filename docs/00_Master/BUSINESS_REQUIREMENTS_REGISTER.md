# El Score OS — Business Requirements Register (BRR)

This document is the permanent source of truth and constitution of requirements for El Score OS. Every feature, workflow, discussion, and decision must be traceable from proposal to deployment. 

Requirements are never deleted; only their statuses change.

---

## Status Classification Map
- **Proposed**: Requirement under initial discussion.
- **Approved**: Business value confirmed, awaiting design.
- **In Design**: UI mockups, schema, or system flow being designed.
- **In Development**: Engineering team currently writing code.
- **Partially Implemented**: Backend services built, UI or secondary integrations pending.
- **Implemented**: Code complete, tested locally.
- **Blocked**: Cannot proceed due to system or design blockers.
- **Deferred**: Postponed to a future milestone.
- **Deprecated**: No longer required by business operations.
- **Verified**: E2E automated/manual verification passed.
- **Released**: Shipped to production.

---

## Active Requirements Register

### 1. Phase 1 — Revenue Engine (Leads & Sales)

#### BRR-REV-001: Lead Registry (CRUD)
- **Module:** Revenue Engine
- **Submodule:** Leads
- **Business Category:** Core Registry
- **Priority:** High
- **Status:** Released
- **Owner:** Sales Head
- **Description:** Basic registry mapping lead creation, edits, notes, and pagination.
- **Business Purpose:** Capture client leads source details and initial inquiries.
- **Business Rules:** Double-fence validations on phone and email formatting.
- **Workflow:** User fills form -> Zod validates -> Saved to `lead` table.
- **Dependencies:** None.
- **Related Database Tables:** `lead`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related UI:** `/dashboard/leads`
- **Related Notifications:** Unified Toast UI (no window alerts).
- **Related History Events:** History log created on creation/status update.
- **Related Permissions:** `lead.create`, `lead.read`, `lead.update`, `lead.delete`
- **Automation Rules:** None.
- **Edge Cases:** Duplicate phone number tracking.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v0.8
- **Future Dependencies:** Sales mapping.

---

### 2. Phase 2 — Organization OS

#### BRR-ORG-001: Employee Onboarding Profile
- **Module:** Organization OS
- **Submodule:** HR Registry
- **Business Category:** Workforce Registry
- **Priority:** Critical
- **Status:** Released
- **Owner:** HR Head
- **Description:** Multi-table creation mapping employee, user_account, designation, and manager.
- **Business Purpose:** Formalize new employee registration.
- **Business Rules:** Circular reporting check (blocks manager loop dependencies). Unique email/phone constraints.
- **Workflow:** Fill onboarding profile -> transactional creation -> rollbacks on failure.
- **Dependencies:** None.
- **Related Database Tables:** `employee`, `user_account`, `employment_assignment`, `reporting_relationship`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`, `UserAccountRepository.ts`
- **Related UI:** `/dashboard/org/employees`
- **Related Notifications:** Welcome notification generated for assignee.
- **Related History Events:** `EMPLOYEE_CREATED` event log.
- **Related Permissions:** `employee.create`
- **Automation Rules:** Create onboarding checklists tasks for new hire.
- **Edge Cases:** Rollback failure handling.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** Attendance policy assignment.

---

#### BRR-ORG-002: Dynamic RBAC Access Control
- **Module:** Organization OS
- **Submodule:** Authorization Security
- **Business Category:** Governance
- **Priority:** Critical
- **Status:** Released
- **Owner:** CEO
- **Description:** Dynamic permissions map filtering widgets and sidebar navigation.
- **Business Purpose:** Enforce strict access control segregation of duties.
- **Business Rules:** Only CEO role can manage permissions mapping. Static checkPermission server helper gates actions.
- **Workflow:** Fetch user roles -> load permissionsMap -> gate sidebar list and API actions.
- **Dependencies:** BRR-ORG-001
- **Related Database Tables:** `role`, `permission`, `employee_role`, `role_permission`
- **Related Services:** `AccessControlService.ts`
- **Related Repositories:** `RoleRepository.ts`, `PermissionRepository.ts`
- **Related UI:** `/dashboard/org/roles`
- **Related Notifications:** Role change notifications.
- **Related History Events:** `ROLE_ASSIGNED` and `ROLE_REVOKED` timeline diffs.
- **Related Permissions:** `role.update`
- **Automation Rules:** None.
- **Edge Cases:** Role caching inconsistencies.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** Temporary Acting assignments integrations.

---

#### BRR-ORG-003: Attendance Clock Station
- **Module:** Organization OS
- **Submodule:** Workforce Clocking
- **Business Category:** Clock station
- **Priority:** High
- **Status:** Released
- **Owner:** HR Head
- **Description:** Realtime check-in, check-out, and break tracking with IP/Location locks.
- **Business Purpose:** Track employee work hour compliance.
- **Business Rules:** Max 1 active session per employee per day. Single check-in constraint.
- **Workflow:** User visits clock widget -> Click Check-in -> session logged.
- **Dependencies:** BRR-ORG-001
- **Related Database Tables:** `attendance`, `attendance_policy`
- **Related Services:** `WorkforceService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related UI:** `/dashboard/workforce`
- **Related Notifications:** Overtime alerts.
- **Related History Events:** `ATTENDANCE_CHECKED_IN`, `ATTENDANCE_CHECKED_OUT`
- **Related Permissions:** `attendance.clock`
- **Automation Rules:** Flag late check-in.
- **Edge Cases:** Midnight shift check-ins.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** Payroll metrics calculation.

---

#### BRR-ORG-004: Central Notification Inbox
- **Module:** Organization OS
- **Submodule:** Communications
- **Business Category:** Platform Utility
- **Priority:** High
- **Status:** Released
- **Owner:** CEO
- **Description:** Dynamic, real-time message distribution inbox for system actions and alerts.
- **Business Purpose:** Centralize system updates and user notifications.
- **Business Rules:** Permanent database logs; physical delete blocked; archive-only allowed.
- **Workflow:** Emit platform event -> construct notification -> write deliveries to recipients inbox.
- **Dependencies:** None.
- **Related Database Tables:** `notification`, `notification_recipient`
- **Related Services:** `PlatformService.ts`
- **Related Repositories:** `NotificationRepository.ts`
- **Related UI:** Header Notification Drawer
- **Related Notifications:** Unified in-app message alerts.
- **Related History Events:** Platform event logged to timeline history.
- **Related Permissions:** None.
- **Automation Rules:** Automatically clean up archived notifications older than 90 days.
- **Edge Cases:** High volume recipients notifications.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** WhatsApp API integration.

---

#### BRR-ORG-005: Timeline Audit Log (History)
- **Module:** Organization OS
- **Submodule:** Compliance Audit
- **Business Category:** Platform Utility
- **Priority:** High
- **Status:** Released
- **Owner:** CEO
- **Description:** Immutable system change logs showing old/new JSON values and performer info.
- **Business Purpose:** Maintain audit records for security and operational compliance.
- **Business Rules:** Immutable trigger blocks all updates/deletes to history table.
- **Workflow:** EventBus.emit() -> SQL Insert to history table.
- **Dependencies:** None.
- **Related Database Tables:** `history`
- **Related Services:** `PlatformService.ts`
- **Related Repositories:** `HistoryRepository.ts`
- **Related UI:** `/dashboard/history`
- **Related Notifications:** Security escalation alerts.
- **Related History Events:** Log entry created.
- **Related Permissions:** `history.vieworganization`, `history.viewdepartment`
- **Automation Rules:** None.
- **Edge Cases:** Large data payload diff truncation.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** None.

---

#### BRR-ORG-006: Bootstrap CEO Immutability Protection
- **Module:** Organization OS
- **Submodule:** Governance
- **Business Category:** Security Guard
- **Priority:** Critical
- **Status:** Released
- **Owner:** CEO
- **Description:** Blocks physical deletion, archiving, role changes, and deactivation of the bootstrap CEO profile.
- **Business Purpose:** Protect root account ownership.
- **Business Rules:** Triggers prevent changes. Service layer and Server actions return errors on violation.
- **Workflow:** Attempt update -> Trigger blocks -> Return error.
- **Dependencies:** BRR-ORG-001
- **Related Database Tables:** `employee`, `user_account`, `employee_role`
- **Related Services:** `EmployeeService.ts`, `AccessControlService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related UI:** `/dashboard/org/employees` (Archive button hidden)
- **Related Notifications:** System alerts.
- **Related History Events:** Blocked mutation attempts audited.
- **Related Permissions:** None.
- **Automation Rules:** None.
- **Edge Cases:** Multiple initial CEO profiles (system restricts to the single bootstrap UID only).
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** CEO Ownership Transfer workflow.

---

#### BRR-ORG-007: Scratch Script Governance Guard
- **Module:** Organization OS
- **Submodule:** Environment Security
- **Business Category:** Security Guard
- **Priority:** Critical
- **Status:** Released
- **Owner:** CEO
- **Description:** Prevents local development scripts from mutating production authentication users.
- **Business Purpose:** Secure production user databases during testing and migrations.
- **Business Rules:** Scripts exit immediately on checking production user email strings.
- **Workflow:** Run script -> `assertTestAccountOnly(email)` runs -> terminates if production.
- **Dependencies:** None.
- **Related Database Tables:** `auth.users`, `user_account`
- **Related Services:** None.
- **Related Repositories:** None.
- **Related UI:** None.
- **Related Notifications:** Slack/webhook alerts on script breaches.
- **Related History Events:** Audit logs on database.
- **Related Permissions:** None.
- **Automation Rules:** None.
- **Edge Cases:** Testing with emails that do not contain 'test' strings.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** CI/CD script execution policies.

---

#### BRR-ORG-008: Polymorphic Assignment Engine (Sprint 8)
- **Module:** Organization OS
- **Submodule:** Operational Workflow Engine
- **Business Category:** Workflow Engine
- **Priority:** High
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** CEO
- **Description:** Reusable assignments layer linking operational objects (Leads, Tasks, Approvals) dynamically.
- **Business Purpose:** Centralize workload assignments, reassignments, and state transitions.
- **Business Rules:** CEO can override all assignments. Department Heads can only assign to reporting staff.
- **Workflow:** Perform assignment -> validation checks -> create `operational_assignment` -> dispatch notification.
- **Dependencies:** BRR-ORG-001
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related UI:** None (Backend Service Ready)
- **Related Notifications:** Assignment pending alerts.
- **Related History Events:** Timeline reassignments diffs.
- **Related Permissions:** `workflow.assign`
- **Automation Rules:** SLA expiry calculation.
- **Edge Cases:** Assignee archived mid-task.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** UI Work Queue dashboard items.

---

#### BRR-ORG-009: Polymorphic Ownership Engine (Sprint 8)
- **Module:** Organization OS
- **Submodule:** Operational Workflow Engine
- **Business Category:** Workflow Engine
- **Priority:** High
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** CEO
- **Description:** Dynamic ownership mappings tracking Direct, Temporary, Department, and Acting responsibility owners.
- **Business Purpose:** Enforce responsibility mapping across all operations items.
- **Business Rules:** Single active owner constraint per entity. Bootstrap CEO ownership cannot be transferred.
- **Workflow:** Call transferOwnership -> check validation -> set active = false on old -> create new active.
- **Dependencies:** BRR-ORG-006
- **Related Database Tables:** `operational_ownership`
- **Related Services:** `OwnershipService.ts`
- **Related Repositories:** `OperationalOwnershipRepository.ts`
- **Related UI:** None (Backend Service Ready)
- **Related Notifications:** Ownership transfer notification.
- **Related History Events:** Ownership changed audit logs.
- **Related Permissions:** `ownership.transfer`
- **Automation Rules:** Revert temporary ownership on date expiry.
- **Edge Cases:** Overlapping temporary ownership periods.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** UI settings page.

---

#### BRR-ORG-010: Work Queue Engine (Sprint 8)
- **Module:** Organization OS
- **Submodule:** Operational Workflow Engine
- **Business Category:** Workflow Engine
- **Priority:** High
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** Operations Manager
- **Description:** Aggregates and divides active work items, tasks, approvals, and notifications into workspaces lists.
- **Business Purpose:** Provide a unified workspace ("My Work") for employees to execute assigned tasks.
- **Business Rules:** Priority weight sorting (Critical > High > Normal > Low). Filter by department constraints.
- **Workflow:** Query employee assignments -> aggregate matching approvals -> categorize by SLA dates.
- **Dependencies:** BRR-ORG-008
- **Related Database Tables:** `operational_assignment`, `operational_approval`
- **Related Services:** `WorkQueueService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`, `OperationalApprovalRepository.ts`
- **Related UI:** None (Backend Service Ready)
- **Related Notifications:** None.
- **Related History Events:** None.
- **Related Permissions:** `workqueue.view`
- **Automation Rules:** Auto-escalate overdue items.
- **Edge Cases:** Performance indexing under thousands of active records.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** UI My Work page.

---

#### BRR-ORG-011: Event-Driven Automation Engine (Sprint 8)
- **Module:** Organization OS
- **Submodule:** Operational Workflow Engine
- **Business Category:** Automation Engine
- **Priority:** High
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** CEO
- **Description:** Dynamically triggers actions (task creation, notifications) based on trigger-condition evaluations.
- **Business Purpose:** Automate workflow steps (e.g. create onboarding tasks when employee is created).
- **Business Rules:** Re-execution tracking logs to prevent loops. Retry limits on failed executions.
- **Workflow:** EventBus emits trigger -> evaluate condition -> insert log (Pending) -> execute action -> update log (Success/Failed).
- **Dependencies:** BRR-ORG-004, BRR-ORG-005
- **Related Database Tables:** `operational_automation_rule`, `operational_automation_log`
- **Related Services:** `AutomationService.ts`
- **Related Repositories:** `OperationalAutomationRepository.ts`
- **Related UI:** None (Backend Service Ready)
- **Related Notifications:** Automation run error notifications.
- **Related History Events:** System audit logs.
- **Related Permissions:** `automation.manage`
- **Automation Rules:** Max 3 retries for failed automation runs.
- **Edge Cases:** Infinite loop trigger chains (e.g. task creation triggers task creation).
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** Webhook actions, dynamic scripting triggers.

---

#### BRR-ORG-012: Multi-Level Approval Engine (Sprint 8)
- **Module:** Organization OS
- **Submodule:** Operational Workflow Engine
- **Business Category:** Workflow Engine
- **Priority:** High
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** Finance Head
- **Description:** Chains approvals sequential levels (e.g., Submitter -> Manager -> Finance Head -> CEO).
- **Business Purpose:** Formalize corporate compliance approvals workflows.
- **Business Rules:** Current level approver block (restricts actions to the active approver in chain).
- **Workflow:** Submit request -> notify level 1 -> Approve advances level -> Reject closes -> Return goes back.
- **Dependencies:** BRR-ORG-008
- **Related Database Tables:** `operational_approval`, `operational_approval_history`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related UI:** None (Backend Service Ready)
- **Related Notifications:** Approval request pending notification.
- **Related History Events:** Step history log logged.
- **Related Permissions:** `approval.action`
- **Automation Rules:** None.
- **Edge Cases:** Delegated acting approver override.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** UI Approvals Inbox.

---

#### BRR-ORG-013: SLA Escalation Engine (Sprint 8)
- **Module:** Organization OS
- **Submodule:** Operational Workflow Engine
- **Business Category:** Workflow Engine
- **Priority:** High
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** CEO
- **Description:** Scans active tasks/assignments, detects SLA violations, escalates status, and transfers alerts.
- **Business Purpose:** Maintain operational promptness and resolve bottleneck states.
- **Business Rules:** Escalation target defaults to active manager. Status changes to Escalated on breach.
- **Workflow:** Run scan -> detect passed due_at -> update status -> notify supervisor -> write history.
- **Dependencies:** BRR-ORG-008
- **Related Database Tables:** `operational_assignment`, `operational_escalation_rule`
- **Related Services:** `EscalationService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related UI:** None (Backend Service Ready)
- **Related Notifications:** SLA Breach alert to manager.
- **Related History Events:** Escalation timeline log.
- **Related Permissions:** `escalation.manage`
- **Automation Rules:** Auto-reassignment to next manager tier after 24 hours.
- **Edge Cases:** Manager on leave/inactive.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** Background cron job execution scheduling.

---

#### BRR-ORG-014: Dynamic Dashboard Metrics Compiler (Sprint 8)
- **Module:** Organization OS
- **Submodule:** Operational Workflow Engine
- **Business Category:** Workflow Engine
- **Priority:** High
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** CEO
- **Description:** Compiles widgets, layouts, active workloads, and approvals metrics based on dynamic permissions maps.
- **Business Purpose:** Tailor metrics dashboards according to employee roles.
- **Business Rules:** No hardcoded role switches. Gated strictly by capability sets.
- **Workflow:** Request dashboard -> fetch permissions -> resolve allowed widget keys -> load counts.
- **Dependencies:** BRR-ORG-010
- **Related Database Tables:** `operational_assignment`, `operational_approval`
- **Related Services:** `OperationalDashboardService.ts`
- **Related Repositories:** None.
- **Related UI:** None (Backend Service Ready)
- **Related Notifications:** None.
- **Related History Events:** None.
- **Related Permissions:** `dashboard.view`
- **Automation Rules:** None.
- **Edge Cases:** Dynamic switching of roles.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Released
- **Version Introduced:** v1.0
- **Future Dependencies:** Frontend dashboards cards renderers.

---

## 3. Registered Missing / Proposed Requirements

#### BRR-ORG-M01: Daily Workforce Operations UI (Login/Logout/Objectives)
- **Module:** Organization OS
- **Submodule:** Daily Operations
- **Business Category:** Workforce Registry
- **Priority:** High
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** Operations Manager
- **Description:** User-facing frontend dashboards to check active work items, plan for the day, track assigned tasks progress, log logout objectives reports, and manager review tools.
- **Business Purpose:** Provide visual execution interface for workforce daily activities.
- **Business Rules:** Objectives report is mandatory before clocking out. Checklist completion validation check.
- **Workflow:** User logs in -> views dashboard items -> logs completed objectives -> HR signs out.
- **Dependencies:** BRR-ORG-003, BRR-ORG-010
- **Related Database Tables:** `attendance`, `task`, `history`
- **Related Services:** `DailyOperationsService.ts`, `WorkQueueService.ts`
- **Related Repositories:** `TaskRepository.ts`
- **Related UI:** `/dashboard/operations/my-day`
- **Related Notifications:** Checklist pending alerts.
- **Related History Events:** Log out checklist submitted timeline logs.
- **Related Permissions:** `operations.checklist`
- **Automation Rules:** None.
- **Edge Cases:** Incomplete checklist force logout overrides.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Verified
- **Version Introduced:** v1.0
- **Future Dependencies:** BRR-ORG-M03

---

#### BRR-ORG-M02: Operational Assignment Acceptance UI Actions
- **Module:** Organization OS
- **Submodule:** Operations Workflows
- **Business Category:** Workflow Engine
- **Priority:** High
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** CEO
- **Description:** Visual actions buttons (Accept, Reject, Transfer, Escalate, Reopen) on assignments items cards.
- **Business Purpose:** Direct user-facing actions on workflow assignments.
- **Business Rules:** Rejected assignments return automatically to assigner. Reopen requires manager authorization.
- **Workflow:** User clicks Accept -> status transitions -> updates timeline history.
- **Dependencies:** BRR-ORG-008
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related UI:** `/dashboard/my-work`
- **Related Notifications:** Status change alert to owner.
- **Related History Events:** Assignment status history log.
- **Related Permissions:** `workflow.action`
- **Automation Rules:** None.
- **Edge Cases:** Multi-party simultaneous acceptance attempts.
- **Implemented:** Yes (Backend complete)
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Verified
- **Version Introduced:** v1.0
- **Future Dependencies:** BRR-ORG-M01

---

#### BRR-ORG-M03: Dynamic Dashboard Widgets Renderer
- **Module:** Organization OS
- **Submodule:** UI Framework
- **Business Category:** UI Component
- **Priority:** High
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** CEO
- **Description:** Renders widgets layout (MyWorkWidget, QuickActionsWidget, RevenueKpisWidget, ActivityFeed) dynamically on the dashboard according to the permissions compiler list.
- **Business Purpose:** Segregate layout visibility at frontend.
- **Business Rules:** Render only widgets returned by the dashboard compiler response.
- **Workflow:** Load dashboard -> call Service action -> retrieve widgets list -> render widgets map.
- **Dependencies:** BRR-ORG-014
- **Related Database Tables:** None.
- **Related Services:** `OperationalDashboardService.ts`
- **Related Repositories:** None.
- **Related UI:** `/dashboard`
- **Related Notifications:** None.
- **Related History Events:** None.
- **Related Permissions:** `dashboard.view`
- **Automation Rules:** None.
- **Edge Cases:** Widgets loading delays.
- **Implemented:** Yes (Backend complete)
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Verified
- **Version Introduced:** v1.0
- **Future Dependencies:** BRR-ORG-M01

---

#### BRR-ORG-M04: Automation Engine Expansion (Webhook Actions & Custom Scripts)
- **Module:** Organization OS
- **Submodule:** Automation Engine
- **Business Category:** Workflow Automation
- **Priority:** Medium
- **Status:** Partially Implemented
- **Owner:** CEO
- **Description:** Expands rule-action mapper to support triggering external webhook URLs and custom JS script execution contexts.
- **Business Purpose:** Integrate third-party systems (WhatsApp notifications, SMS) into system automations.
- **Business Rules:** External script executions must run in isolated sandboxed contexts.
- **Workflow:** EventBus trigger -> execute webhook POST.
- **Dependencies:** BRR-ORG-011
- **Related Database Tables:** `operational_automation_rule`
- **Related Services:** `AutomationService.ts`
- **Related Repositories:** `OperationalAutomationRepository.ts`
- **Related UI:** `/dashboard/settings/automations`
- **Related Notifications:** Webhook failures notifications.
- **Related History Events:** Webhook execution logged.
- **Related Permissions:** `automation.configure`
- **Automation Rules:** Max timeout 5 seconds on webhooks.
- **Edge Cases:** Webhook retries loop detection.
- **Implemented:** Yes (Backend complete)
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Verified
- **Version Introduced:** v1.0
- **Future Dependencies:** External SMS SDK.

---

#### BRR-ORG-M05: Multi-Branch Approval Chains (Parallel Approvals)
- **Module:** Organization OS
- **Submodule:** Approval Engine
- **Business Category:** Compliance Audit
- **Priority:** Medium
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** Operations Head
- **Description:** Support parallel approvals levels (where multiple users must approve in any order before advancing).
- **Business Purpose:** Streamline approval workflows where departmental approval is distributed.
- **Business Rules:** Parallel nodes must specify min approval count required (e.g. 2 out of 3 approvers).
- **Workflow:** Submit approval -> alert parallel group -> capture multiple approvals -> advance on threshold.
- **Dependencies:** BRR-ORG-012
- **Related Database Tables:** `operational_approval`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related UI:** `/dashboard/approvals`
- **Related Notifications:** Parallel approvers updates.
- **Related History Events:** Parallel steps logged.
- **Related Permissions:** `approval.configure`
- **Automation Rules:** Auto-remind pending approvers every 12 hours.
- **Edge Cases:** Conflicting approvals (1 approves, 1 rejects in parallel group).
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Verified
- **Version Introduced:** v1.0
- **Future Dependencies:** BRR-ORG-M02

---

#### BRR-ORG-M06: Escalation Action Pipeline (Custom Actions on Timeout)
- **Module:** Organization OS
- **Submodule:** Escalation Engine
- **Business Category:** Workflow Automation
- **Priority:** Medium
- **Status:** Implemented
- **Owner:** CEO
- **Description:** Adds configurable timeout action scripts (e.g. re-assign, send warning SMS, suspend account) to the SLA escalation engine.
- **Business Purpose:** Standardize operational penalties and alerts for overdue work.
- **Business Rules:** Action list must be signed off by HR and CEO.
- **Workflow:** Timeout detected -> fetch escalation action -> execute target action.
- **Dependencies:** BRR-ORG-013
- **Related Database Tables:** `operational_escalation_rule`
- **Related Services:** `EscalationService.ts`
- **Related Repositories:** `OperationalEscalationRepository.ts`
- **Related UI:** None.
- **Related Notifications:** Escalation warning.
- **Related History Events:** SLA Penalty events audited.
- **Related Permissions:** `escalation.configure`
- **Automation Rules:** Escalate task priority to Critical after 2 sequential timeout periods.
- **Edge Cases:** Suspension of key personnel accounts.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Verified
- **Version Introduced:** v1.0
- **Future Dependencies:** BRR-ORG-M04

---

#### BRR-ORG-M07: Delegated Acting Ownership Transfers (Proxy Permissions)
- **Module:** Organization OS
- **Submodule:** Ownership Engine
- **Business Category:** Governance
- **Priority:** Medium
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** HR Head
- **Description:** Support delegation of ownership duties to proxy employee (Temporary acting ownership) automatically syncing with RLS policies.
- **Business Purpose:** Cover leave periods and temporary acting designations transitions.
- **Business Rules:** Proxy permissions automatically deactivate on start/end dates bounds.
- **Workflow:** Create temporary ownership -> RLS matches proxy owner -> proxy logs check-in -> auto-expires.
- **Dependencies:** BRR-ORG-009
- **Related Database Tables:** `operational_ownership`, `temporary_acting_assignment`
- **Related Services:** `OwnershipService.ts`, `DailyOperationsService.ts`, `DelegationService.ts`
- **Related Repositories:** `OperationalOwnershipRepository.ts`
- **Related UI:** `/dashboard/settings/acting`
- **Related Notifications:** Proxy active alert.
- **Related History Events:** Proxy activity timelines.
- **Related Permissions:** `ownership.delegate`
- **Automation Rules:** Auto-expire proxy assignments.
- **Edge Cases:** Proxy performing CEO actions.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Verified
- **Version Introduced:** v1.0
- **Future Dependencies:** BRR-ORG-M02

---

#### BRR-ORG-M08: System-Wide Business Process Workflows Validator
- **Module:** Organization OS
- **Submodule:** Compliance Audit
- **Business Category:** Governance
- **Priority:** High
- **Status:** Partially Implemented
- **Owner:** CEO
- **Description:** Visual mapping validation rules matching workflows: HR, Sales, Academic, Finance, Operations, and Support.
- **Business Purpose:** Enforce strict process transitions (e.g. Sales cannot declare lead closed until Finance confirms Payment record).
- **Business Rules:** Hard checks preventing manual status updates on locked business object stages.
- **Workflow:** Request update -> query status validator -> permit/deny.
- **Dependencies:** None.
- **Related Database Tables:** All Core Registry tables.
- **Related Services:** All Module Services.
- **Related Repositories:** All Repositories.
- **Related UI:** General registry interfaces.
- **Related Notifications:** Workflow constraint warning.
- **Related History Events:** Blocked workflow steps logged.
- **Related Permissions:** `workflow.configure`
- **Automation Rules:** Auto-alert department heads on process errors.
- **Edge Cases:** Administrative override protocols.
- **Implemented:** Yes (Backend complete)
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Verified
- **Version Introduced:** v1.0
- **Future Dependencies:** All modules.

---

#### BRR-ORG-M09: Departmental Workload KPI Dashboards (Leaderboards)
- **Module:** Organization OS
- **Submodule:** Operations Reports
- **Business Category:** Operations Registry
- **Priority:** Medium
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** Operations Head
- **Description:** Visual leadership cards and KPI metrics grids tracking task completion speed, SLA breach counts, and active items volumes per department.
- **Business Purpose:** Provide departmental output visibility.
- **Business Rules:** View restricted to Department managers and CEO.
- **Workflow:** Gather dashboard stats -> aggregate by department -> render comparison graphs.
- **Dependencies:** BRR-ORG-014
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `OperationalDashboardService.ts`
- **Related Repositories:** None.
- **Related UI:** `/dashboard/operations/kpis`
- **Related Notifications:** None.
- **Related History Events:** None.
- **Related Permissions:** `operations.kpi.view`
- **Automation Rules:** None.
- **Edge Cases:** Departments with highly skewed staff counts.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Verified
- **Version Introduced:** v1.0
- **Future Dependencies:** BRR-ORG-M03

---

#### BRR-ORG-M10: Workload Balancing & Smart Auto-Routing
- **Module:** Organization OS
- **Submodule:** Operations Workflows
- **Business Category:** Workflow Engine
- **Priority:** Medium
- **Status:** Backend Complete, UI Complete, Fully Operational
- **Owner:** Operations Head
- **Description:** Smart routing engine that assigns leads, demos, and tasks automatically based on current workload volumes and performance speeds of reporting employees.
- **Business Purpose:** Prevent employee overload and optimize dispatch efficiency.
- **Business Rules:** Auto-route assignments only to employees whose active assignments count is below limits.
- **Workflow:** Assignment generated -> fetch workload limits -> select employee with lowest workload -> assign.
- **Dependencies:** BRR-ORG-008, BRR-ORG-010
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `AssignmentService.ts`, `WorkQueueService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related UI:** None.
- **Related Notifications:** Auto-route assignment alerts.
- **Related History Events:** Auto-route audits.
- **Related Permissions:** `workflow.autoroute`
- **Automation Rules:** None.
- **Edge Cases:** All available employees exceed workload threshold capacity.
- **Implemented:** Yes
- **Tested:** Yes
- **Verified:** Yes
- **Deployment Status:** Verified
- **Version Introduced:** v1.0
- **Future Dependencies:** BRR-ORG-M02
