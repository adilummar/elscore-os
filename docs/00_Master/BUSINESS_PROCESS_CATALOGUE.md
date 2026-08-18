# El Score Academy — Business Process Catalogue

This catalogue defines the permanent operational processes governing El Score Academy business flows. Every current and future software module must align with the definitions, decision parameters, and validation guards documented herein.

---

## 1. Executive Management

### Process: EXE-001 — CEO Daily Operations
- **Purpose:** Provide daily oversight, approvals override, and systemic adjustments.
- **Trigger:** Start of working day.
- **Inputs:** Operational Health Dashboard, Overdue Work list, Critical Alerts queue.
- **Outputs:** Approved operational overrides, strategic interventions.
- **Owner:** CEO
- **Participants:** CEO, Operations Manager, Department Heads.
- **Workflow:**
  1. CEO logs in and reviews live Organization Health metrics.
  2. Inspects pending operational escalations queue.
  3. Executes emergency assignment overrides or workflow approvals if needed.
- **Decision Points:**
  - If a critical metric (e.g., SLA breach count) exceeds threshold -> Initiate department performance review.
- **Assignments:** System-wide overrides assigned directly by CEO.
- **Approvals:** Final executive approvals on multi-level chains.
- **Notifications:** CEO override alerts broadcasted to affected assigners/assignees.
- **Automation:** Scheduled triggers alert CEO if a high-value lead remains unassigned > 2 hours.
- **History:** All CEO actions logged as immutable timeline audits.
- **Permissions:** `system.override`, `dashboard.organization`
- **Reports:** CEO Daily Activity Logs.
- **KPIs:** Executive decision speed.
- **Business Rules:** CEO holds highest priority overrides across all operational modules.
- **Edge Cases:** CEO on leaves (system delegates to acting Operations Manager).
- **Failure Handling:** Fallback routing to Operations Manager.
- **Recovery:** Admin audit restore utility.
- **Related BRR Requirement IDs:** BRR-ORG-006, BRR-ORG-M08
- **Related Database Tables:** `operational_assignment`, `operational_ownership`, `attendance`
- **Related Services:** `AssignmentService.ts`, `DailyOperationsService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/operations/override`

### Process: EXE-002 — Operations Manager Daily Operations
- **Purpose:** Maintain day-to-day organizational execution and workflow load balancing.
- **Trigger:** Start of office hours.
- **Inputs:** Departmental workload leaderboards, active queues, pending checkout reports.
- **Outputs:** Rebalanced workloads, validated checkout checksheets.
- **Owner:** Operations Manager
- **Participants:** Operations Manager, Department Heads, Staff.
- **Workflow:**
  1. Operations Manager reviews department workload totals.
  2. Reassigns unbalanced queues to lower workload employees.
  3. Processes pending daily objectives approvals and checkouts.
- **Decision Points:**
  - If employee workload count > 5 active assignments -> Re-route new items.
- **Assignments:** Manual or auto-balanced queue routing.
- **Approvals:** Sign-off on employee checkout reports.
- **Notifications:** Workload alerts sent when capacity limits are hit.
- **Automation:** Smart auto-routing rules assign tasks based on load.
- **History:** Workload balancing events logged.
- **Permissions:** `dashboard.organization`, `operations.workload.balance`
- **Reports:** Daily Operational Health summary.
- **KPIs:** Workflow dispatch speed, load distribution index.
- **Business Rules:** Cannot inherit CEO-specific profile protection rules.
- **Edge Cases:** Sudden workforce shortage.
- **Failure Handling:** Fallback to manual queue selections.
- **Recovery:** Operations Manager overrides.
- **Related BRR Requirement IDs:** BRR-ORG-M01, BRR-ORG-M10
- **Related Database Tables:** `operational_assignment`, `attendance`, `daily_objective`
- **Related Services:** `AssignmentService.ts`, `DailyOperationsService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/operations/workload`

### Process: EXE-003 — Executive Reviews
- **Purpose:** Periodic review of operational targets, objectives, and process bottlenecks.
- **Trigger:** Weekly or Monthly schedule.
- **Inputs:** Historical timeline databases, SLA reports, KPI aggregations.
- **Outputs:** Updated business workflows, revised SLAs policies.
- **Owner:** CEO
- **Participants:** CEO, Operations Manager, Department Heads.
- **Workflow:**
  1. Compile weekly/monthly SLA metrics and target completions.
  2. Discuss process failures, bottlenecks, and complaints resolution timelines.
  3. Reconfigure workflow rules or priority mappings in settings.
- **Decision Points:**
  - If department SLA breaches > 10% -> Re-align staffing levels or redesign processes.
- **Assignments:** Process improvement actions assigned to Department Heads.
- **Approvals:** CEO sign-off on policy adjustments.
- **Notifications:** None (Review minutes circulated via email).
- **Automation:** Monthly report compilation schedulers.
- **History:** Policy changes logged to settings history.
- **Permissions:** `kpi.view`, `settings.update`
- **Reports:** Weekly Operational Review deck.
- **KPIs:** Structural realignments frequency, SLA breach trends.
- **Business Rules:** Changes must be verified in staging before production update.
- **Edge Cases:** Major structural changes midway through active sprints.
- **Failure Handling:** Revert structure configuration to stable backups.
- **Recovery:** Manual configuration restore.
- **Related BRR Requirement IDs:** BRR-ORG-M08, BRR-ORG-M09
- **Related Database Tables:** `business_calendar`, `role`, `permission`
- **Related Services:** `AccessControlService.ts`, `CalendarService.ts`
- **Related Repositories:** `RoleRepository.ts`, `PermissionRepository.ts`
- **Related APIs:** `/api/executive/review`

### Process: EXE-004 — Strategic Decision Flow
- **Purpose:** Govern major structural changes and pricing rules modifications.
- **Trigger:** Strategic planning meeting outcomes.
- **Inputs:** Market reports, financial inputs, current pricing lists.
- **Outputs:** Updated pricing matrices, new branch definitions.
- **Owner:** CEO
- **Participants:** CEO, Finance Head, Operations Manager.
- **Workflow:**
  1. Draft pricing rules updates or new course structure configs.
  2. Run finance validation check on profitability projections.
  3. Publish and deploy updated tables to registry.
- **Decision Points:**
  - If profit margins drop below target -> Reject pricing proposals.
- **Assignments:** Price book management assigned to Finance Head.
- **Approvals:** Requires CEO double-signature approvals.
- **Notifications:** Broadcast updates to Admissions and Sales teams.
- **Automation:** Scheduled activate triggers on pricing updates.
- **History:** Log updates to price-book tables.
- **Permissions:** `pricing.manage`
- **Reports:** Price book changes audit report.
- **KPIs:** Strategic updates deployment velocity.
- **Business Rules:** Retrospective price updates on active admissions are strictly blocked.
- **Edge Cases:** Active student billing midway.
- **Failure Handling:** Block transaction; trigger manager review override.
- **Recovery:** Price rollback to preceding version.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `admission`, `payment`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/pricing/update`

### Process: EXE-005 — Company KPI Review
- **Purpose:** Analyze overall organizational metrics, revenue performance, and admissions velocities.
- **Trigger:** Daily/Weekly schedulers.
- **Inputs:** Live Revenue aggregate tables, Admission volumes.
- **Outputs:** Real-time KPI summaries.
- **Owner:** CEO
- **Participants:** CEO, Operations Manager, Finance Head.
- **Workflow:**
  1. Fetch today's aggregated payments and admissions logs.
  2. Map velocities against monthly projections.
- **Decision Points:**
  - If daily revenue targets fall short -> Alert Sales and Marketing teams.
- **Assignments:** Remedial tasks dispatched to Sales Head.
- **Approvals:** None.
- **Notifications:** Auto-alerts on target breaches.
- **Automation:** Automatic scheduled compiler reports.
- **History:** Daily KPI snapshot entries archived.
- **Permissions:** `kpi.view`
- **Reports:** Executive KPI Dashboard.
- **KPIs:** Lead-to-Admission conversion rate, Daily Revenue total.
- **Business Rules:** Data is read-only for general staff.
- **Edge Cases:** Delayed payment confirmations.
- **Failure Handling:** Mark stats as pending verification.
- **Recovery:** Manual sync with banking logs.
- **Related BRR Requirement IDs:** BRR-ORG-014, BRR-ORG-M09
- **Related Database Tables:** `payment`, `admission`, `demo`
- **Related Services:** `OperationalDashboardService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/reports/kpis`

### Process: EXE-006 — Department Performance Review
- **Purpose:** Track specific department performance indexes and SLA behaviors.
- **Trigger:** End of Month.
- **Inputs:** Departmental SLA breach counts, task completion indexes.
- **Outputs:** Department rating and bottleneck updates.
- **Owner:** Operations Manager
- **Participants:** Operations Manager, Department Heads.
- **Workflow:**
  1. Operations Manager aggregates monthly SLA breaches by department.
  2. Evaluates task queues throughput speed.
- **Decision Points:**
  - If a department SLA breach rate exceeds 15% -> Trigger process redesign.
- **Assignments:** Corrective training assigned to under-performing leads.
- **Approvals:** Operations Manager validation.
- **Notifications:** Bottleneck alerts sent to Department Head.
- **Automation:** None.
- **History:** Logs saved to performance archives.
- **Permissions:** `kpi.view`, `dashboard.organization`
- **Reports:** Department SLA Breaches Report.
- **KPIs:** Mean time to task completion, SLA breach rate.
- **Business Rules:** Performance logs are restricted to managers.
- **Edge Cases:** Seasonal workload spikes.
- **Failure Handling:** Exclude holiday periods from SLA metrics checks.
- **Recovery:** Recalculate without holidays.
- **Related BRR Requirement IDs:** BRR-ORG-014, BRR-ORG-M09
- **Related Database Tables:** `operational_assignment`, `business_holiday`
- **Related Services:** `OperationalDashboardService.ts`, `CalendarService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/reports/departments`

### Process: EXE-007 — Escalation Review
- **Purpose:** Audit and resolve tasks and assignments escalated due to SLA breach.
- **Trigger:** SLA breach detection trigger.
- **Inputs:** Escalation Queue items.
- **Outputs:** Reassigned tasks, penalty timeline logging.
- **Owner:** Operations Manager
- **Participants:** Operations Manager, Assignee Manager.
- **Workflow:**
  1. Trigger detects overdue SLA, moves task to Escalation Queue.
  2. Operations Manager reviews reason for breach.
  3. Reassigns to backup personnel or extends SLA dynamically.
- **Decision Points:**
  - If employee has consecutive breaches -> Route task to supervisor immediately.
- **Assignments:** Assigned to backup operator.
- **Approvals:** Operations Manager sign-off on SLA extensions.
- **Notifications:** Broadcast notification to supervisor.
- **Automation:** Auto-escalation triggers on SLA due dates.
- **History:** Log escalation history entry.
- **Permissions:** `workflow.action`, `system.override`
- **Reports:** Escalation Trends Report.
- **KPIs:** Mean time to resolve escalations.
- **Business Rules:** Critical assignments must escalate within 4 hours.
- **Edge Cases:** Assignee on emergency leaves.
- **Failure Handling:** Auto-reassign to department head.
- **Recovery:** Manual review override.
- **Related BRR Requirement IDs:** BRR-ORG-013, BRR-ORG-M06
- **Related Database Tables:** `operational_assignment`, `reporting_relationship`
- **Related Services:** `EscalationService.ts`, `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/operations/escalate`

### BPMN Sequence Diagram: Executive Overrides & KPI Review
```mermaid
sequenceDiagram
    autonumber
    actor CEO as Executive CEO
    actor Ops as Operations Manager
    participant Services as Operational Services
    participant DB as Postgres Schema

    Ops->>Services: Compile Operational Health metrics
    Services->>DB: Query checked-in, revenue, admissions
    DB-->>Services: Live operational figures
    Services-->>Ops: Return Operational Health stats
    alt Target SLA Breached
        Ops->>Services: Trigger Escalation override
        Services->>DB: Update assignment status to 'Escalated'
        DB->>DB: Fire history timeline triggers
        Services->>CEO: Send Critical Alert notification
        CEO->>Services: Override assignment & reassign to backup
        Services->>DB: Insert new active assignment
        DB-->>Services: Success
        Services-->>CEO: Complete notification
    end
```

---

## 2. Workforce Operations

### Process: WRK-001 — Employee Login
- **Purpose:** Record daily check-in, set online presence status, and verify account mapping.
- **Trigger:** Employee logs in to application.
- **Inputs:** Credentials, Client Metadata.
- **Outputs:** Active auth session, Attendance check-in record.
- **Owner:** HR Head
- **Participants:** Employee, IT Administrator.
- **Workflow:**
  1. Employee enters email and password credentials.
  2. Auth server confirms validity and maps user account fields.
  3. Insert attendance check-in row for today.
- **Decision Points:**
  - If login is past shift start time -> Mark record as `is_late = true`.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** Late login alert sent to employee.
- **Automation:** Autocheck location/IP address parameters.
- **History:** Log `LOGIN_SUCCESS` to timeline registry.
- **Permissions:** `authenticated`
- **Reports:** Daily Attendance List.
- **KPIs:** Login puncture accuracy.
- **Business Rules:** Duplicate active attendance check-in on the same date is blocked.
- **Edge Cases:** Multi-device login mapping.
- **Failure Handling:** Block transaction; return authentication failure notice.
- **Recovery:** Manual check-in request template submission.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-003
- **Related Database Tables:** `attendance`, `user_account`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/auth/login`

### Process: WRK-002 — Employee Logout
- **Purpose:** Verify work completions, log EOD report, and conclude attendance tracking.
- **Trigger:** Employee clicks log out checkout.
- **Inputs:** EOD summary remarks, daily objectives statuses.
- **Outputs:** Attendance check-out record, status offline.
- **Owner:** HR Head
- **Participants:** Employee, Reporting Manager.
- **Workflow:**
  1. Employee initiates checkout process.
  2. System scans for unfinished daily objectives or outstanding critical tasks.
  3. Employee submits summary; system saves check-out datetime.
- **Decision Points:**
  - If objectives are pending and summary < 10 characters -> Block checkout.
- **Assignments:** Checkout review request assigned to manager.
- **Approvals:** Requires Manager post-checkout review verification.
- **Notifications:** Manager notified of employee logout and EOD report.
- **Automation:** Auto-calculate work shift minutes.
- **History:** Log checkout audit log.
- **Permissions:** `authenticated`
- **Reports:** Daily Activity logs summary.
- **KPIs:** Checkout checklists compliance rate.
- **Business Rules:** Shift duration must be calculated: `check_out - check_in - break_minutes`.
- **Edge Cases:** Employee forgets to log out (system auto-closes shift at midnight).
- **Failure Handling:** System triggers auto-clock-out exception remarks.
- **Recovery:** Manager manual corrections override.
- **Related BRR Requirement IDs:** BRR-ORG-003, BRR-ORG-M01
- **Related Database Tables:** `attendance`, `daily_objective`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/auth/logout`

### Process: WRK-003 — Daily Objectives
- **Purpose:** Document checklist of tasks the employee intends to complete during the shift.
- **Trigger:** Post login check-in.
- **Inputs:** Objectives checklist items (JSON format).
- **Outputs:** Today's daily objectives entry.
- **Owner:** Employee's Supervisor
- **Participants:** Employee, Manager.
- **Workflow:**
  1. Employee opens "My Day" and drafts objectives.
  2. Submits list to database.
  3. Updates items as done throughout the day.
- **Decision Points:**
  - If objectives checklist is empty -> Prompt reminder alerts on dashboard.
- **Assignments:** None.
- **Approvals:** Manager reviews and approves list during daily sync.
- **Notifications:** Pending objectives alerts.
- **Automation:** None.
- **History:** Objectives state transitions saved.
- **Permissions:** `operations.checklist`
- **Reports:** Daily objectives status registry.
- **KPIs:** Objectives completion percentage.
- **Business Rules:** Must be submitted within 1 hour of check-in.
- **Edge Cases:** Objectives modified mid-shift.
- **Failure Handling:** Allow manual edits; flag update timestamp in log.
- **Recovery:** Database restoration.
- **Related BRR Requirement IDs:** BRR-ORG-M01, BRR-ORG-M08
- **Related Database Tables:** `daily_objective`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/operations/objectives`

### Process: WRK-004 — Daily Work Planning
- **Purpose:** Align individual queues with daily objectives.
- **Trigger:** Start of working hours.
- **Inputs:** Assigned Work queue, calendar meetings.
- **Outputs:** Sorted daily schedule.
- **Owner:** Employee
- **Participants:** Employee, Manager.
- **Workflow:**
  1. Employee fetches active assignments from MyWorkWidget.
  2. Sequences items based on priority rules (Critical/High first).
  3. Maps targets to today's objectives checklist.
- **Decision Points:**
  - If workload exceeds daily capacity limit -> Flag items for re-assignment request.
- **Assignments:** Self-planning queue.
- **Approvals:** None.
- **Notifications:** None.
- **Automation:** Queue pre-sorting by due date parameters.
- **History:** User interface sorting preferences saved.
- **Permissions:** `dashboard.view`
- **Reports:** Employee task plan.
- **KPIs:** Planning accuracy index.
- **Business Rules:** Tasks with breach SLA times within 6 hours must be pinned to top.
- **Edge Cases:** Critical task injected mid-day.
- **Failure Handling:** Re-sort dashboard priorities automatically.
- **Recovery:** Clear filters toggle.
- **Related BRR Requirement IDs:** BRR-ORG-010, BRR-ORG-M01
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `WorkQueueService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/work/planning`

### Process: WRK-005 — Work Queue Review
- **Purpose:** Analyze active queues to discover bottlenecks or unaccepted tasks.
- **Trigger:** Intermittent schedule (every 2 hours).
- **Inputs:** Work Queue items.
- **Outputs:** Queue status checklist, warning logs.
- **Owner:** Manager
- **Participants:** Manager, Employee.
- **Workflow:**
  1. Manager views dashboard departments workload queues.
  2. Filters by unaccepted status or items with breach warnings.
  3. Contacts assignee or performs reassignments override.
- **Decision Points:**
  - If a task remains in "Assigned" status (unaccepted) > 2 hours -> Alert assignee.
- **Assignments:** Reassignment routing.
- **Approvals:** None.
- **Notifications:** Acceptance alerts.
- **Automation:** Auto-reminders on pending acceptances.
- **History:** Audit trail logs generated.
- **Permissions:** `dashboard.department`
- **Reports:** Department Queue performance report.
- **KPIs:** Average task acceptance time (Target: < 30 minutes).
- **Business Rules:** Manager can only review queues of reporting employees.
- **Edge Cases:** Employee on unexpected absence.
- **Failure Handling:** Route queue to department head.
- **Recovery:** Manual review intervention.
- **Related BRR Requirement IDs:** BRR-ORG-010, BRR-ORG-M02
- **Related Database Tables:** `operational_assignment`, `reporting_relationship`
- **Related Services:** `WorkQueueService.ts`, `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/work/queue-review`

### Process: WRK-006 — Pending Work Review
- **Purpose:** Verify outstanding tasks nearing their deadlines.
- **Trigger:** Real-time scheduler check.
- **Inputs:** Overdue and warning status lists.
- **Outputs:** Notification payloads.
- **Owner:** Operations Manager
- **Participants:** Employee, Manager.
- **Workflow:**
  1. System checks SLA margins of active assignments.
  2. Marks items nearing breach with warnings.
  3. Aggregates counts on dashboard.
- **Decision Points:**
  - If SLA has breached -> Move to Escalation Review.
- **Assignments:** Backup operator re-assignment.
- **Approvals:** None.
- **Notifications:** Pre-breach alerts sent.
- **Automation:** SLA margin checker cron job.
- **History:** Warn log entries saved.
- **Permissions:** `dashboard.organization`
- **Reports:** SLA warnings list.
- **KPIs:** Warning response index.
- **Business Rules:** Warnings trigger at 25% remaining SLA duration.
- **Edge Cases:** Delayed calendar holiday sync.
- **Failure Handling:** Fetch default SLA times.
- **Recovery:** Database configurations check.
- **Related BRR Requirement IDs:** BRR-ORG-013, BRR-ORG-M09
- **Related Database Tables:** `operational_assignment`, `business_calendar`
- **Related Services:** `EscalationService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/work/pending`

### Process: WRK-007 — Completed Work Review
- **Purpose:** Audit completed tasks to verify output quality.
- **Trigger:** Task completion submission by employee.
- **Inputs:** Completed task, evidence logs.
- **Outputs:** Approved and verified status update.
- **Owner:** Assignee Manager
- **Participants:** Employee, Manager.
- **Workflow:**
  1. Employee marks assignment as `Completed`.
  2. System notifies manager to review.
  3. Manager logs in, inspects results, and marks task as `Verified` or rejects it back to `Assigned`.
- **Decision Points:**
  - If output quality is rejected -> Move status back to `Assigned` with notes.
- **Assignments:** Return task to assignee.
- **Approvals:** Manager verification approval.
- **Notifications:** Feedback alerts to employee.
- **Automation:** Locked fields trigger when status is Verified.
- **History:** Change audit logs generated.
- **Permissions:** `workflow.action`
- **Reports:** Completed work quality reports.
- **KPIs:** Task rejection rate.
- **Business Rules:** Re-opened tasks inherit previous timeline history.
- **Edge Cases:** Manager rejects verification twice.
- **Failure Handling:** Route dispute to Department Head.
- **Recovery:** Operations Manager override.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M02
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/work/verify`

### Process: WRK-008 — End-of-Day Report
- **Purpose:** Document daily completions summary and handovers before checking out.
- **Trigger:** Check-out click.
- **Inputs:** Completion summary.
- **Outputs:** Active EOD row, updated remarks in attendance.
- **Owner:** Employee
- **Participants:** Employee, Supervisor.
- **Workflow:**
  1. Employee fills EOD text box.
  2. System validates checklist and registers output.
  3. Session ends.
- **Decision Points:**
  - If work objectives are incomplete -> EOD report text is mandatory (minimum 10 characters).
- **Assignments:** Review assigned to Manager.
- **Approvals:** None.
- **Notifications:** Manager notified of report.
- **Automation:** Shift close triggers automatically.
- **History:** Summary logged in attendance timeline.
- **Permissions:** `authenticated`
- **Reports:** Daily Handover summaries.
- **KPIs:** Report compliance rate.
- **Business Rules:** Report cannot be modified post checkout.
- **Edge Cases:** Network failure during submit.
- **Failure Handling:** Save locally first, retry connection on load.
- **Recovery:** Backdate log via HR tools.
- **Related BRR Requirement IDs:** BRR-ORG-M01, BRR-ORG-M08
- **Related Database Tables:** `attendance`, `daily_objective`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/operations/eod-report`

### Process: WRK-009 — Manager Review
- **Purpose:** Authorize employee attendance corrections and checkout reports.
- **Trigger:** Manager reviews Daily checkout logs.
- **Inputs:** Employee checkout reports and EOD summaries.
- **Outputs:** Verified and approved attendance records.
- **Owner:** Manager
- **Participants:** Manager, Employee.
- **Workflow:**
  1. Manager inspects checked out employees profiles and checkout summaries.
  2. Verifies hours worked and shift accuracy.
  3. Clicks `Approve` to verify shift logs.
- **Decision Points:**
  - If employee shift logs require corrections -> Mark attendance with correction requested flags.
- **Assignments:** Assigned to HR for final correction inputs.
- **Approvals:** Manager checkout verification.
- **Notifications:** Employee notified of review outcomes.
- **Automation:** Auto-approvals for clean, non-late shifts.
- **History:** Log review results.
- **Permissions:** `operations.checklist.approve`
- **Reports:** Approved Attendance registry.
- **KPIs:** Review completion delay (Target: < 24 hours).
- **Business Rules:** Managers cannot review their own attendance logs.
- **Edge Cases:** Dispute on shift duration hours.
- **Failure Handling:** Route dispute to HR Head.
- **Recovery:** HR manual corrections.
- **Related BRR Requirement IDs:** BRR-ORG-M01, BRR-ORG-M08
- **Related Database Tables:** `attendance`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/operations/manager-review`

### Process: WRK-010 — Attendance Exceptions
- **Purpose:** Process anomalies in employee logs (missing punches, wrong locations).
- **Trigger:** System night-run scanner.
- **Inputs:** System logs, daily attendance logs.
- **Outputs:** Generated attendance correction requests.
- **Owner:** HR Head
- **Participants:** Employee, Manager, HR Executive.
- **Workflow:**
  1. Night job scans for active logins with no logout punches.
  2. Creates correction rows automatically with warning flags.
  3. Prompts employee to submit details on next login.
- **Decision Points:**
  - If employee does not submit correction within 3 days -> Flag shift as unpaid.
- **Assignments:** Assigned to Employee to fix.
- **Approvals:** Requires Manager or HR approval.
- **Notifications:** Exception warnings sent.
- **Automation:** System exceptions generation script.
- **History:** Correction history logged.
- **Permissions:** `attendance.correct`
- **Reports:** Attendance Exceptions report.
- **KPIs:** Exception resolution index.
- **Business Rules:** Correction dates cannot be backdated > 14 days.
- **Edge Cases:** Employee on consecutive leaves.
- **Failure Handling:** HR override.
- **Recovery:** Manual log correction by HR admin.
- **Related BRR Requirement IDs:** BRR-ORG-003, BRR-ORG-M08
- **Related Database Tables:** `attendance`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/attendance/exception`

### Process: WRK-011 — Late Login
- **Purpose:** Log and monitor employees arriving past their schedule template start bounds.
- **Trigger:** Check-in past grace period limit.
- **Inputs:** Schedule templates, check-in time.
- **Outputs:** Late flag record.
- **Owner:** HR Head
- **Participants:** Employee, Manager.
- **Workflow:**
  1. Check-in registered.
  2. System compares time with shift start template + 15 minutes grace limit.
  3. Marks `is_late = true` and logs alert.
- **Decision Points:**
  - If employee is late > 3 times a month -> Trigger warning email.
- **Assignments:** None.
- **Approvals:** Manager sign-off on late explanations.
- **Notifications:** Manager notified of late punch.
- **Automation:** Auto-flag check-in parameters.
- **History:** Log late history counter.
- **Permissions:** `authenticated`
- **Reports:** Monthly Late Punches metrics.
- **KPIs:** Attendance punctual percentage.
- **Business Rules:** Grace period is exactly 15 minutes.
- **Edge Cases:** Shift changes mid-day.
- **Failure Handling:** HR manual check-in override.
- **Recovery:** Re-sync shift template details.
- **Related BRR Requirement IDs:** BRR-ORG-003, BRR-ORG-M08
- **Related Database Tables:** `attendance`, `business_calendar`
- **Related Services:** `DailyOperationsService.ts`, `CalendarService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/attendance/late-login`

### Process: WRK-012 — Early Logout
- **Purpose:** Monitor employees departing before shift end target times.
- **Trigger:** Check-out click before schedule template end time.
- **Inputs:** Check-out time, schedule template.
- **Outputs:** Early departure flag.
- **Owner:** HR Head
- **Participants:** Employee, Manager.
- **Workflow:**
  1. Employee clicks check-out.
  2. System compares time with schedule template end time.
  3. Marks `is_early_departure = true` and requires justification text.
- **Decision Points:**
  - If checkout is > 30 minutes early -> Require Manager digital approval before logout.
- **Assignments:** None.
- **Approvals:** Manager approval.
- **Notifications:** Manager alert sent.
- **Automation:** Auto-flag checkout parameters.
- **History:** Log early departures.
- **Permissions:** `authenticated`
- **Reports:** Monthly Early Departures list.
- **KPIs:** Shift completion index.
- **Business Rules:** Early checkout justification must contain at least 20 characters.
- **Edge Cases:** Shift shortened by supervisor decision.
- **Failure Handling:** Allow override by Manager key.
- **Recovery:** Adjust attendance record post-facto.
- **Related BRR Requirement IDs:** BRR-ORG-003, BRR-ORG-M08
- **Related Database Tables:** `attendance`, `business_calendar`
- **Related Services:** `DailyOperationsService.ts`, `CalendarService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/attendance/early-logout`

### Process: WRK-013 — No Activity Detection
- **Purpose:** Flag employee accounts showing 0 task movements or updates for extended durations during shift.
- **Trigger:** Inactivity scanner (run hourly).
- **Inputs:** Assignment update timeline timestamps.
- **Outputs:** Inactivity alert flags.
- **Owner:** Operations Manager
- **Participants:** Employee, Manager.
- **Workflow:**
  1. Scheduler checks last update time on assignments for active checked-in employees.
  2. If no logs found for > 3 consecutive hours -> Flag account presence as "Idle".
  3. Alert supervisor to check status.
- **Decision Points:**
  - If employee has valid explanation (e.g., in meetings) -> Manager clears flag.
- **Assignments:** Follow-up assigned to Manager.
- **Approvals:** None.
- **Notifications:** Supervisor alert sent.
- **Automation:** System idle scanner cron.
- **History:** Log idle alert events.
- **Permissions:** `dashboard.department`
- **Reports:** Idle workforce reports.
- **KPIs:** Workforce active efficiency.
- **Business Rules:** Meetings logged on business calendar exclude accounts from inactivity scans.
- **Edge Cases:** Tasks completed offline.
- **Failure Handling:** Skip warning; require employee explanation on next action.
- **Recovery:** Manager manual override.
- **Related BRR Requirement IDs:** BRR-ORG-014, BRR-ORG-M01
- **Related Database Tables:** `attendance`, `operational_assignment`, `daily_objective`
- **Related Services:** `DailyOperationsService.ts`, `OperationalDashboardService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/operations/inactivity`

### BPMN Sequence Diagram: Workforce Check-in & Gated Checkout
```mermaid
sequenceDiagram
    autonumber
    actor Employee as Staff Member
    actor Mgr as Reporting Manager
    participant DB as Postgres Schema
    participant Services as DailyOperationsService

    Employee->>Services: Puncture Check-In
    Services->>DB: Check active attendance for date
    alt Already checked in
        DB-->>Employee: Error (Duplicate punch blocked)
    else Clear
        DB->>DB: Save check-in log (late check applied)
        DB-->>Employee: Check-In confirmed
    end
    
    Employee->>Services: Initiate Checkout Request
    Services->>DB: Scan daily objectives and outstanding task lists
    DB-->>Services: Outstanding Critical tasks exist & objectives pending
    alt Summary missing or < 10 characters
        Services-->>Employee: Block checkout (EOD summary explanation mandatory)
    else Summary provided
        Services->>DB: Commit check-out log & calculate shift minutes
        DB->>DB: Trigger EventBus notification
        DB-->>Employee: Checked out successfully
        Services->>Mgr: Route EOD Checkout Report for review
    end
```

---

## 3. Human Resources (HR)

### Process: HR-001 — Candidate Recruitment
- **Purpose:** Source and list candidates for job openings.
- **Trigger:** Job vacancy requisition approved by CEO.
- **Inputs:** Job Description, Requisition parameters.
- **Outputs:** Sourced Candidate records in registry.
- **Owner:** HR Head
- **Participants:** HR Specialist, Department Head.
- **Workflow:**
  1. HR post openings to portals.
  2. Capture incoming resumes and details in candidate table.
- **Decision Points:**
  - If candidate does not meet education/experience thresholds -> Reject candidate profile.
- **Assignments:** Assigned to HR Specialist.
- **Approvals:** CEO requisition approvals.
- **Notifications:** None.
- **Automation:** Parsing email inputs.
- **History:** Candidate history created.
- **Permissions:** `candidate.manage`
- **Reports:** Open vacancies tracker.
- **KPIs:** Sourced candidates count.
- **Business Rules:** Sourced candidates email must not overlap active employee emails.
- **Edge Cases:** Duplicate candidate profiles.
- **Failure Handling:** Merge records on duplicate email validation.
- **Recovery:** DB merge tools.
- **Related BRR Requirement IDs:** BRR-ORG-001
- **Related Database Tables:** `employee`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/hr/recruitment`

### Process: HR-002 — Interview
- **Purpose:** Evaluate candidate skills and role alignment.
- **Trigger:** Candidate selection for vetting.
- **Inputs:** Candidate ID, interviewer list, interview date.
- **Outputs:** Interview score cards, feedback notes.
- **Owner:** HR Head
- **Participants:** Interviewer (Manager), HR Specialist, Candidate.
- **Workflow:**
  1. Schedule slot on business calendar.
  2. Manager conducts interview and records scores in candidate feed.
- **Decision Points:**
  - If average score < 7/10 -> Mark candidate status as "Rejected".
- **Assignments:** Interview task assigned to Manager.
- **Approvals:** None.
- **Notifications:** Candidate calendar alerts.
- **Automation:** Calendar slot reservations.
- **History:** Interview notes saved.
- **Permissions:** `candidate.evaluate`
- **Reports:** Interview score cards lists.
- **KPIs:** Interview turnaround time.
- **Business Rules:** Interviewers must report to the department where role resides.
- **Edge Cases:** Interviewer unavailable (system triggers auto-reschedule options).
- **Failure Handling:** Reschedule to next slot.
- **Recovery:** Manual schedule update.
- **Related BRR Requirement IDs:** BRR-ORG-001
- **Related Database Tables:** `employee`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/hr/interview`

### Process: HR-003 — Selection
- **Purpose:** Formally approve candidate for hiring selection.
- **Trigger:** Complete interview scores review.
- **Inputs:** Sourced candidate ratings list.
- **Outputs:** Selection authorization certificate.
- **Owner:** Department Head
- **Participants:** Department Head, HR Specialist.
- **Workflow:**
  1. Department Head reviews candidate scorecards.
  2. Changes candidate status in database to "Selected".
  3. Forwards profile to HR to build offer sheet.
- **Decision Points:**
  - If department head rejects -> Move candidate status to "Archived".
- **Assignments:** Offer generation task assigned to HR Specialist.
- **Approvals:** Requires Department Head sign-off.
- **Notifications:** HR Specialist alert sent.
- **Automation:** Status triggers notification events.
- **History:** Candidate state logs updated.
- **Permissions:** `candidate.select`
- **Reports:** Monthly Selects report.
- **KPIs:** Sourced-to-Selected conversion rate.
- **Business Rules:** Selection requires minimum of 2 interviewer checkouts signatures.
- **Edge Cases:** Selected candidate declines immediately.
- **Failure Handling:** Re-open candidates pool.
- **Recovery:** Re-schedule preceding candidate interviews.
- **Related BRR Requirement IDs:** BRR-ORG-001
- **Related Database Tables:** `employee`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/hr/select`

### Process: HR-004 — Offer
- **Purpose:** Draft, approve, and extend employment offer letter.
- **Trigger:** Selection approval.
- **Inputs:** Offer details (Salary, designation, date of joining).
- **Outputs:** Generated Offer Letter document.
- **Owner:** HR Head
- **Participants:** HR Head, CEO, Candidate.
- **Workflow:**
  1. HR Specialist drafts offer details.
  2. Routes draft to CEO for budget approvals.
  3. Emails official offer parameters to candidate.
- **Decision Points:**
  - If salary exceeds designation salary cap -> Trigger CEO override approval.
- **Assignments:** Assigned to HR Specialist.
- **Approvals:** Requires CEO budget sign-off.
- **Notifications:** Candidate offer email.
- **Automation:** PDF document generation scripts.
- **History:** Offer letter logs generated.
- **Permissions:** `offer.manage`
- **Reports:** Offers extended tracker.
- **KPIs:** Offer acceptance rate.
- **Business Rules:** Offers remain active for acceptance exactly 7 days.
- **Edge Cases:** Offer negotiations request.
- **Failure Handling:** Block transaction; return budget cap warning.
- **Recovery:** Adjust salary parameters or fetch CEO override.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-M05
- **Related Database Tables:** `employee`
- **Related Services:** `EmployeeService.ts`, `ApprovalService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/hr/offer`

### Process: HR-005 — Joining
- **Purpose:** Confirm candidate acceptance, target join date, and complete document upload.
- **Trigger:** Candidate returns signed offer.
- **Inputs:** Signed offer copy, personal documents (ID proof, education certificates).
- **Outputs:** Joining status confirmed in registry.
- **Owner:** HR Head
- **Participants:** HR Specialist, Candidate.
- **Workflow:**
  1. HR uploads candidate files to record.
  2. Confirms Joining Date in system configuration.
  3. Creates provisional employee record in employee table.
- **Decision Points:**
  - If documents are incomplete -> Put joining checklist on "Hold".
- **Assignments:** Onboarding assigned to IT admin.
- **Approvals:** None.
- **Notifications:** IT team alert.
- **Automation:** Onboarding checklist generation.
- **History:** Registry logs updated.
- **Permissions:** `employee.create`
- **Reports:** Upcoming Joinings report.
- **KPIs:** Document verification speed.
- **Business Rules:** Official joining requires valid verified identity documents.
- **Edge Cases:** Join date extension requested.
- **Failure Handling:** Update target date details in database.
- **Recovery:** Manual adjustment.
- **Related BRR Requirement IDs:** BRR-ORG-001
- **Related Database Tables:** `employee`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/hr/join`

### Process: HR-006 — Employee Onboarding (Existing)
- **Purpose:** Provision logins, schedules, manager structure, and access roles.
- **Trigger:** Candidate arrives on Day 1.
- **Inputs:** Verified candidate parameters, schedule template.
- **Outputs:** Active employee account, User account map, reporting manager assignment.
- **Owner:** HR Head
- **Participants:** HR Specialist, IT Administrator, Assigned Manager.
- **Workflow:**
  1. HR triggers employee setup workflow.
  2. IT provisions Supabase logins and temporary passwords.
  3. System creates user_account map, role mappings, and reporting relationship.
- **Decision Points:**
  - If reporting manager has reporting loop -> Abort and require selection of supervisor.
- **Assignments:** Onboarding tasks assigned to employee.
- **Approvals:** Approved by HR Manager.
- **Notifications:** Sent login credentials email containing temporary pass.
- **Automation:** Transaction rollbacks on table inserts failure.
- **History:** Log `EMPLOYEE_CREATED` in system history.
- **Permissions:** `employee.create`
- **Reports:** Daily Onboarding lists.
- **KPIs:** Average onboarding completion speed (< 4 hours).
- **Business Rules:** Circular reporting dependency check strictly enforced.
- **Edge Cases:** System rollback failures.
- **Failure Handling:** Rollback Auth setups if DB transactions fail.
- **Recovery:** Trigger cleanup scripts.
- **Related BRR Requirement IDs:** BRR-ORG-001
- **Related Database Tables:** `employee`, `user_account`, `employment_assignment`, `reporting_relationship`, `employee_role`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`, `UserAccountRepository.ts`
- **Related APIs:** `/api/employees/onboard`

### Process: HR-007 — Training
- **Purpose:** Track employee completion of mandatory operational training checklists.
- **Trigger:** Onboarding complete.
- **Inputs:** Employee ID, training courses list.
- **Outputs:** Training completion certificate in database.
- **Owner:** HR Head
- **Participants:** Employee, Trainer (Manager).
- **Workflow:**
  1. System creates training checklists tasks automatically.
  2. Employee takes training modules.
  3. Trainer verifies skills and logs completed checks.
- **Decision Points:**
  - If score < 80% on evaluation tests -> Assign retraining checklists modules.
- **Assignments:** Reassigned training tasks.
- **Approvals:** Trainer sign-off.
- **Notifications:** Training completed alerts.
- **Automation:** Auto-assign modules.
- **History:** Log evaluation results.
- **Permissions:** `employee.train`
- **Reports:** Compliance training status reports.
- **KPIs:** Training pass rates.
- **Business Rules:** Mandatory training must finish within 14 days of onboard.
- **Edge Cases:** Employee on emergency leaves during training period.
- **Failure Handling:** HR Head manual extension.
- **Recovery:** Override date limits in system calendar.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-M08
- **Related Database Tables:** `employee`, `task`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `TaskRepository.ts`
- **Related APIs:** `/api/hr/training`

### Process: HR-008 — Probation
- **Purpose:** Evaluate new hire performance during initial 3-month window.
- **Trigger:** 3-month probation date milestone.
- **Inputs:** Probation evaluation reports.
- **Outputs:** Confirmation or extension recommendation.
- **Owner:** Manager
- **Participants:** Employee, Manager, HR Head.
- **Workflow:**
  1. System alerts manager 15 days before probation end date.
  2. Manager audits employee's KPI metrics and workload completion speeds.
  3. Submits probation checkout recommendation form.
- **Decision Points:**
  - If performance targets are unmet -> Extend probation or recommend termination.
- **Assignments:** Review assigned to Manager.
- **Approvals:** Requires HR Head and Manager signatures.
- **Notifications:** Probation warnings.
- **Automation:** Scheduled milestone warnings.
- **History:** Save evaluation documents.
- **Permissions:** `probation.evaluate`
- **Reports:** Monthly Probations status report.
- **KPIs:** Confirmation percentage.
- **Business Rules:** Extension limit is maximum 3 additional months.
- **Edge Cases:** Delayed manager evaluation feedback.
- **Failure Handling:** Auto-extend probation by 15 days if review is missed.
- **Recovery:** Admin manual change.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-M05
- **Related Database Tables:** `employee`
- **Related Services:** `EmployeeService.ts`, `ApprovalService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/hr/probation`

### Process: HR-009 — Confirmation
- **Purpose:** Upgrade employee status from probationer to permanent staff.
- **Trigger:** Approved probation review confirmation recommendation.
- **Inputs:** Confirmation recommendation sheet.
- **Outputs:** Employee status updated to Permanent.
- **Owner:** HR Head
- **Participants:** HR Specialist, Employee, CEO.
- **Workflow:**
  1. HR drafts confirmation letter parameters.
  2. Routes package to CEO for signatures.
  3. Updates employee status to Permanent in database.
- **Decision Points:**
  - If probation extension was recommended -> Keep status on Probation.
- **Assignments:** Confirmation action assigned to HR Specialist.
- **Approvals:** Requires CEO confirmation signature.
- **Notifications:** Welcome Permanent notification to employee.
- **Automation:** Automatically update profile status logs.
- **History:** Change logged to history timeline.
- **Permissions:** `employee.confirm`
- **Reports:** Confirmed Employees list.
- **KPIs:** Probation transition speed.
- **Business Rules:** Confirmation date must match the official date of join + probation length.
- **Edge Cases:** Delayed confirmation processing.
- **Failure Handling:** HR override backdating allowed.
- **Recovery:** Manual registry correction.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-M05
- **Related Database Tables:** `employee`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/hr/confirm`

### Process: HR-010 — Promotion
- **Purpose:** Advance employee designation, role, and salary parameters.
- **Trigger:** Performance cycle outcome or manual override recommendation.
- **Inputs:** Promotion request, designation parameters, salary update details.
- **Outputs:** Updated employee designation assignment, updated salary tables.
- **Owner:** CEO
- **Participants:** CEO, HR Head, Reporting Manager, Employee.
- **Workflow:**
  1. Manager drafts promotion recommendation.
  2. HR verifies budget limits and updates designation structures.
  3. CEO approves update.
- **Decision Points:**
  - If promotion violates structural designation tree -> Block update.
- **Assignments:** Promotion processing assigned to HR Specialist.
- **Approvals:** Requires CEO double-approvals signatures.
- **Notifications:** Broadcast promotion announcement to organization.
- **Automation:** Auto-elevate permissions mappings on promotion date.
- **History:** Full audit log entries recorded.
- **Permissions:** `employee.promote`
- **Reports:** Promotions history logs.
- **KPIs:** Promotion cycle turnaround time.
- **Business Rules:** Permissions matrices must sync immediately with the new designation roles.
- **Edge Cases:** Retrospective promotions.
- **Failure Handling:** Block transaction; trigger structure check logs.
- **Recovery:** Restore previous role assignment.
- **Related BRR Requirement IDs:** BRR-ORG-002, BRR-ORG-M05
- **Related Database Tables:** `employee`, `employee_role`, `employment_assignment`
- **Related Services:** `EmployeeService.ts`, `AccessControlService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/hr/promote`

### Process: HR-011 — Department Transfer
- **Purpose:** Shift employee from one department context to another.
- **Trigger:** Strategic restructuring or employee transfer request.
- **Inputs:** Employee ID, target department, transfer date.
- **Outputs:** Updated employment assignment record, new reporting hierarchy.
- **Owner:** HR Head
- **Participants:** Employee, Current Manager, Target Manager, HR Specialist.
- **Workflow:**
  1. HR initiates transfer draft.
  2. Target manager accepts employee transfer.
  3. HR registers new `employment_assignment` and manager pointers in DB.
- **Decision Points:**
  - If employee transfer creates reporting loops in target hierarchy -> Block action.
- **Assignments:** Work queue handovers assigned to employee.
- **Approvals:** Requires current and target manager confirmations.
- **Notifications:** Shift notifications sent to both departments.
- **Automation:** Automatically clears active department widget accesses.
- **History:** Log transfer details in history registry.
- **Permissions:** `employee.transfer`
- **Reports:** Inter-department transfers log.
- **KPIs:** Handover completion speed.
- **Business Rules:** Active assignments in old department must be closed or reassigned before transfer completes.
- **Edge Cases:** Ongoing student classes handling for transferred tutors.
- **Failure Handling:** Block transfer transaction until slots replacements are assigned.
- **Recovery:** Revert assignment update.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-M08
- **Related Database Tables:** `employee`, `employment_assignment`, `reporting_relationship`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/hr/transfer/department`

### Process: HR-012 — Role Transfer
- **Purpose:** Update employee access security role mappings.
- **Trigger:** Job change or promotion.
- **Inputs:** Employee ID, new primary role target.
- **Outputs:** Updated role association database rows.
- **Owner:** CEO
- **Participants:** CEO, HR Head, Employee.
- **Workflow:**
  1. HR drafts role change request.
  2. System checks if new role is active.
  3. Commits change; updates permission cache vectors.
- **Decision Points:**
  - If role to assign has no defined permissions mapping -> Reject assignment.
- **Assignments:** Role setup assigned to HR Specialist.
- **Approvals:** Requires CEO override digital sign-off.
- **Notifications:** Security warnings sent on login.
- **Automation:** Auto-expire old permissions keys.
- **History:** Security role changes logged.
- **Permissions:** `role.assign`
- **Reports:** Role Assignment Audit.
- **KPIs:** Permissions sync latency.
- **Business Rules:** An employee can have only one primary role active at any point.
- **Edge Cases:** Role change during active temporary acting delegation.
- **Failure Handling:** Retain old role, log security error details.
- **Recovery:** CEO override.
- **Related BRR Requirement IDs:** BRR-ORG-002, BRR-ORG-M08
- **Related Database Tables:** `employee_role`, `role`
- **Related Services:** `AccessControlService.ts`
- **Related Repositories:** `EmployeeRoleRepository.ts`
- **Related APIs:** `/api/hr/transfer/role`

### Process: HR-013 — Termination
- **Purpose:** Formally separate an employee from organization operations and block system access.
- **Trigger:** Resignation accepted or dismissal notice issued.
- **Inputs:** Employee ID, separation reason, separation date.
- **Outputs:** Disabled user account, closed attendance, cleared active assignments.
- **Owner:** HR Head
- **Participants:** Employee, Manager, IT Administrator, HR Specialist.
- **Workflow:**
  1. HR registers separation details and separation date.
  2. System flags user account status as Disabled.
  3. Reassigns outstanding tasks to manager.
- **Decision Points:**
  - If employee holds critical active business objects (e.g. leads, student classes) -> Block termination until reassigned.
- **Assignments:** Handover task queues generated.
- **Approvals:** Requires CEO final sign-off.
- **Notifications:** IT team notified to revoke email domains.
- **Automation:** Scheduled login blocks at termination date.
- **History:** Separation log added to audit archive.
- **Permissions:** `employee.terminate`
- **Reports:** Terminated Employees list.
- **KPIs:** Security clearance speed.
- **Business Rules:** Terminated employee logins must be rejected immediately at login stage.
- **Edge Cases:** Retroactive terminations.
- **Failure Handling:** Block checkout logs, send warnings to HR Specialist.
- **Recovery:** IT manual lock-out.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-M08
- **Related Database Tables:** `employee`, `user_account`, `operational_assignment`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/employees/terminate`

### Process: HR-014 — Archive
- **Purpose:** Move employee data to historical records to maintain system performance.
- **Trigger:** Termination grace period expiry (typically 30 days post termination).
- **Inputs:** Terminated employee ID.
- **Outputs:** Archived status, encrypted profile fields.
- **Owner:** IT Administrator
- **Participants:** IT Administrator, HR Head.
- **Workflow:**
  1. Chron job scans for terminated employees past grace period.
  2. Sets status to Archived.
  3. Relational check ensures no active assignments are broken.
- **Decision Points:**
  - If active dependencies still link to employee -> Block archive, flag warning.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** IT archive status log email.
- **Automation:** Automated scheduler archiving.
- **History:** Audit history logs updated.
- **Permissions:** `employee.archive`
- **Reports:** Archived Employees database.
- **KPIs:** Clean-up compliance index.
- **Business Rules:** Archived records must not be deleted; database columns are preserved for historical compliance.
- **Edge Cases:** Structural dependency loops.
- **Failure Handling:** Keep profile in Terminated state, log constraint exception.
- **Recovery:** Database administrator script correction.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-M08
- **Related Database Tables:** `employee`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/employees/archive`

### Process: HR-015 — Employee Restoration
- **Purpose:** Reactivate an archived or terminated employee profile (e.g. rehiring).
- **Trigger:** Rehire decision.
- **Inputs:** Archived employee ID, new date of join, new designation.
- **Outputs:** Active employee entry, restored login parameters.
- **Owner:** CEO
- **Participants:** HR Head, Employee, CEO.
- **Workflow:**
  1. HR drafts restoration profile details.
  2. System checks if email is active or maps elsewhere.
  3. CEO approves; user account mapping reactivated.
- **Decision Points:**
  - If previous termination reason was "Do Not Rehire" -> Block restoration.
- **Assignments:** Assignment of role and schedules.
- **Approvals:** Requires CEO override approval.
- **Notifications:** Restoration announcement.
- **Automation:** Re-enable user logins credentials in Auth.
- **History:** Restoration audit events recorded.
- **Permissions:** `employee.restore`
- **Reports:** Restored Employees report.
- **KPIs:** Setup speed.
- **Business Rules:** Historic logs and performance timelines must be preserved intact.
- **Edge Cases:** Restoration of long-term archived employees.
- **Failure Handling:** Block login reactivation; prompt HR manual setups check.
- **Recovery:** Supabase Auth override console.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-M08
- **Related Database Tables:** `employee`, `user_account`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/employees/restore`

### BPMN Sequence Diagram: Candidate Lifecycle to Onboarding
```mermaid
flowchart TD
    Candidate[Candidate App] -->|vacancies trigger| Sourcing[Candidate Recruitment]
    Sourcing -->|filter scorecard| Interview[Interviews Scheduled]
    Interview -->|scores > 7| Selection[ Hired Selected]
    Selection -->|offer drafted| Offer[CEO Offer sign-off]
    Offer -->|docs verified| Join[Join registry]
    Join -->|Day 1 trigger| Onboarding[Employee Onboarding Transaction]
    Onboarding -->|Supabase Auth setup| DB[Create User account map]
    DB -->|Circular checks pass| Active[Active Employee Account]
    DB -->|Circular fails| Rollback[Transaction rollback]
```

---

## 4. Sales

### Process: SAL-001 — Lead Capture
- **Purpose:** Register inbound inquiries from web forms, ads, or manual walks.
- **Trigger:** Webhook capture from Facebook Ads or manual submit.
- **Inputs:** Lead Name, contact details, inquiry type.
- **Outputs:** Lead entry in lead table.
- **Owner:** Sales Head
- **Participants:** Marketing Specialist, Sales Executive.
- **Workflow:**
  1. Web form captures contact parameters.
  2. Zod checks validity.
  3. Saves entry to `lead` table.
- **Decision Points:**
  - If contact phone is duplicate of active lead -> Log entry as inquiry on existing lead.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** Sales Coordinator alert.
- **Automation:** Auto-format validation.
- **History:** Lead timeline created.
- **Permissions:** `lead.create`
- **Reports:** Inbound Lead Source reports.
- **KPIs:** Inbound capture accuracy.
- **Business Rules:** Lead must specify at least one valid phone or email.
- **Edge Cases:** Incorrect country codes formatting.
- **Failure Handling:** Move invalid entries to Scrap queue.
- **Recovery:** Manual review of scrap queue.
- **Related BRR Requirement IDs:** BRR-REV-001
- **Related Database Tables:** `lead`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related APIs:** `/api/leads/capture`

### Process: SAL-002 — Lead Qualification
- **Purpose:** Segment leads based on purchase intent and eligibility context.
- **Trigger:** Lead assignment check.
- **Inputs:** Inquiry type, budget options.
- **Outputs:** Lead status marked Qualified or Unqualified.
- **Owner:** Sales Coordinator
- **Participants:** Sales Coordinator, Sales Counsellor.
- **Workflow:**
  1. Coordinator reviews inquiry notes.
  2. Places call to verify candidate interest.
  3. Updates status to Qualified in lead table.
- **Decision Points:**
  - If lead target location is out of service area -> Mark Unqualified.
- **Assignments:** Assign to Sales Counsellor.
- **Approvals:** None.
- **Notifications:** Qualified notification sent.
- **Automation:** Auto-update status logs.
- **History:** Change timeline updated.
- **Permissions:** `lead.update`
- **Reports:** Qualification conversion report.
- **KPIs:** Qualification percentage.
- **Business Rules:** Qualification calls must occur within 24 hours of capture.
- **Edge Cases:** Lead does not answer call (system updates call counter).
- **Failure Handling:** Route to Follow-up queue.
- **Recovery:** Scheduled callbacks.
- **Related BRR Requirement IDs:** BRR-REV-001
- **Related Database Tables:** `lead`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related APIs:** `/api/leads/qualify`

### Process: SAL-003 — Lead Assignment
- **Purpose:** Match qualified leads with suitable Sales Counsellors based on active workloads.
- **Trigger:** Lead status becomes Qualified.
- **Inputs:** Lead ID, Sales Counsellor profiles lists.
- **Outputs:** Active operational assignment record.
- **Owner:** Sales Head
- **Participants:** Sales Coordinator, Sales Counsellor.
- **Workflow:**
  1. Coordinator reviews counsellors workloads.
  2. Selects counsellor with lowest active load.
  3. Inserts `operational_assignment` row.
- **Decision Points:**
  - If a counsellor's load > 10 active leads -> Skip assignment to that profile.
- **Assignments:** Assigned to Sales Counsellor.
- **Approvals:** Coordinator override.
- **Notifications:** Counsellor widget alerts.
- **Automation:** Smart auto-routing based on workload limits.
- **History:** Assignment log recorded.
- **Permissions:** `lead.assign`
- **Reports:** Lead assignments dashboard.
- **KPIs:** Assignment dispatch lag (Target: < 15 minutes).
- **Business Rules:** Tutors or support profiles cannot receive lead assignments.
- **Edge Cases:** No available counsellor under workload caps.
- **Failure Handling:** Auto-assign to Sales Head for manual triage.
- **Recovery:** Sales Head manual distribution.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M10
- **Related Database Tables:** `lead`, `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/leads/assign`

### Process: SAL-004 — Lead Acceptance
- **Purpose:** Confirm counsellor's receipt and ownership of assigned lead.
- **Trigger:** Counsellor clicks "Accept Lead" on card widget.
- **Inputs:** Assignment ID.
- **Outputs:** Assignment status marked Accepted.
- **Owner:** Sales Counsellor
- **Participants:** Sales Counsellor, Coordinator.
- **Workflow:**
  1. Counsellor opens widget list.
  2. Clicks Accept button.
  3. System saves acceptance timestamp.
- **Decision Points:**
  - If lead acceptance exceeds SLA due date -> Flag assignment as SLA Breached.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** Coordinator notified of acceptance.
- **Automation:** System registers checklist updates.
- **History:** Timeline history update saved.
- **Permissions:** `workflow.action`
- **Reports:** Acceptance compliance logs.
- **KPIs:** Acceptance velocity index.
- **Business Rules:** Acceptance must occur within 2 hours of assignment (office hours).
- **Edge Cases:** Network timeout during click.
- **Failure Handling:** Auto-requeue if unaccepted post SLA breach.
- **Recovery:** Coordinator manual override.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M02
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/leads/accept`

### Process: SAL-005 — Lead Rejection
- **Purpose:** Reject lead assignment with valid reason parameters.
- **Trigger:** Counsellor clicks "Reject Lead" on widget.
- **Inputs:** Assignment ID, rejection reason selection.
- **Outputs:** Rejected status update, task returned to assigner.
- **Owner:** Sales Counsellor
- **Participants:** Sales Counsellor, Sales Coordinator.
- **Workflow:**
  1. Counsellor chooses Reject and selects reason.
  2. System logs rejection timestamp.
  3. Re-routes assignment row back to Sales Coordinator.
- **Decision Points:**
  - If rejection reason is "Incorrect Segment" -> Re-qualify lead.
- **Assignments:** Reassigned back to Coordinator.
- **Approvals:** None (Action returned automatically).
- **Notifications:** Coordinator alert sent.
- **Automation:** Auto-requeue on rejection.
- **History:** Rejection reason saved to history log.
- **Permissions:** `workflow.action`
- **Reports:** Lead Rejection Analysis report.
- **KPIs:** Assignment rejection frequency.
- **Business Rules:** Rejections must include written justification.
- **Edge Cases:** Repeated rejections of same lead.
- **Failure Handling:** Move task to Sales Head manual review queue.
- **Recovery:** Coordinator overrides.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M02
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/leads/reject`

### Process: SAL-006 — Lead Reassignment
- **Purpose:** Transfer active lead ownership from one counsellor to another.
- **Trigger:** Staff leaves, load rebalancing, or escalation.
- **Inputs:** Current assignment ID, target counsellor ID, reason.
- **Outputs:** Completed status on old assignment, new active assignment record.
- **Owner:** Sales Head
- **Participants:** Sales Head, Target Counsellor.
- **Workflow:**
  1. Sales Head runs reassignment override.
  2. Closes old assignment status, mapping notes.
  3. Issues new assignment row to target counsellor.
- **Decision Points:**
  - If target counsellor exceeds workload limits -> Block reassignment.
- **Assignments:** Assigned to target counsellor.
- **Approvals:** Sales Head sign-off.
- **Notifications:** Target counsellor notified.
- **Automation:** Automatically transfer timeline history access.
- **History:** Full timeline history preserved on new record.
- **Permissions:** `lead.assign`
- **Reports:** Reassignments history log.
- **KPIs:** Rebalancing cycle speed.
- **Business Rules:** Historical assignments are read-only to prevent audit gaps.
- **Edge Cases:** Reassignment during active customer callback.
- **Failure Handling:** Rollback transaction.
- **Recovery:** Restructure assignment parameters manually.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M02
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/leads/reassign`

### Process: SAL-007 — Follow-up
- **Purpose:** Perform scheduled calls or texts to move lead through funnel.
- **Trigger:** Follow-up task schedule date.
- **Inputs:** Lead ID, interaction comments.
- **Outputs:** Follow-up log, new scheduled follow-up.
- **Owner:** Sales Counsellor
- **Participants:** Sales Counsellor, Client.
- **Workflow:**
  1. System displays pending follow-ups on counsellor widget.
  2. Counsellor performs call.
  3. Records results and sets next follow-up date target.
- **Decision Points:**
  - If client requests callback date -> Update target schedule calendar date.
- **Assignments:** Self-schedule.
- **Approvals:** None.
- **Notifications:** Next follow-up reminders.
- **Automation:** Auto-create next follow-up task rows.
- **History:** Interaction notes saved to history.
- **Permissions:** `lead.update`
- **Reports:** Daily Follow-ups report.
- **KPIs:** Follow-up schedule precision.
- **Business Rules:** Tardy follow-ups past 48 hours trigger SLA warnings.
- **Edge Cases:** Client requests no more contacts.
- **Failure Handling:** Move status to Lost Lead.
- **Recovery:** None (Remove from active list).
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `lead`, `operational_assignment`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related APIs:** `/api/leads/followup`

### Process: SAL-008 — Demo Booking
- **Purpose:** Register and schedule demo classes for candidate leads.
- **Trigger:** Client agrees to slot.
- **Inputs:** Lead ID, target demo date, student grade, time slot.
- **Outputs:** Booking record in demo table.
- **Owner:** Sales Counsellor
- **Participants:** Sales Counsellor, Parent, Demo Coordinator.
- **Workflow:**
  1. Counsellor checks calendar slots for available tutors.
  2. Confirms time slot with parent.
  3. Submits details to create demo record.
- **Decision Points:**
  - If no tutor available for selected slot -> Reject booking, suggest alternatives.
- **Assignments:** Coordinator allocation.
- **Approvals:** None.
- **Notifications:** Parent and Demo Coordinator notified.
- **Automation:** System registers booking parameters.
- **History:** Demo booking history logged.
- **Permissions:** `demo.book`
- **Reports:** Booked Demos lists.
- **KPIs:** Booking frequency rate.
- **Business Rules:** Bookings must be registered at least 24 hours in advance.
- **Edge Cases:** Duplicate slots requests.
- **Failure Handling:** Block booking; prompt slot check.
- **Recovery:** Calendar slot reload.
- **Related BRR Requirement IDs:** BRR-REV-001
- **Related Database Tables:** `demo`, `business_calendar`
- **Related Services:** `CalendarService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/demos/book`

### Process: SAL-009 — Demo Completion
- **Purpose:** Record details of successful demo sessions.
- **Trigger:** Demo class finished by tutor.
- **Inputs:** Tutor feedback remarks, attendance parameters.
- **Outputs:** Demo status marked Completed.
- **Owner:** Demo Coordinator
- **Participants:** Tutor, Student, Coordinator.
- **Workflow:**
  1. Tutor completes class and logs details.
  2. Coordinator checks attendance records.
  3. Marks status as Completed in demo table.
- **Decision Points:**
  - If tutor feedback notes "Absent" -> Mark demo as Failed.
- **Assignments:** None.
- **Approvals:** Coordinator sign-off.
- **Notifications:** Sales Counsellor alert.
- **Automation:** System updates lead status flags.
- **History:** Completion status logged.
- **Permissions:** `demo.complete`
- **Reports:** Completed Demos reports.
- **KPIs:** Demo completion success index.
- **Business Rules:** Completed status updates must occur within 2 hours of slot.
- **Edge Cases:** Student disconnected midway.
- **Failure Handling:** Flag session as incomplete, schedule retry.
- **Recovery:** Coordinator override.
- **Related BRR Requirement IDs:** BRR-REV-001
- **Related Database Tables:** `demo`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `TaskRepository.ts`
- **Related APIs:** `/api/demos/complete`

### Process: SAL-010 — Negotiation
- **Purpose:** Adjust packages and prices options to close deals.
- **Trigger:** Demo completion success feedback.
- **Inputs:** Target package choice, discount options.
- **Outputs:** Pricing quotes, proposed admissions.
- **Owner:** Sales Counsellor
- **Participants:** Sales Counsellor, Parent, Sales Head.
- **Workflow:**
  1. Counsellor drafts discount proposals.
  2. Submits quotes for approval if discount > standard limit.
  3. Parents confirm terms.
- **Decision Points:**
  - If discount > 15% -> Require Sales Head digital approval signature.
- **Assignments:** Approval assigned to Sales Head.
- **Approvals:** Requires Sales Head approval.
- **Notifications:** Approval alerts sent.
- **Automation:** Price calculations algorithms.
- **History:** Discount history logged.
- **Permissions:** `lead.update`
- **Reports:** Discounts extended report.
- **KPIs:** Deal closure velocities.
- **Business Rules:** Custom discount cap is strictly capped at 25% max limit.
- **Edge Cases:** Verbal agreement delays.
- **Failure Handling:** Block transaction; return limit error.
- **Recovery:** Adjust discount parameters.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M05
- **Related Database Tables:** `lead`, `operational_approval`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/sales/negotiate`

### Process: SAL-011 — Sale Closure
- **Purpose:** Record final payments and submit admissions details.
- **Trigger:** Parent confirms payment.
- **Inputs:** Payment reference number, deposit date, selected package parameters.
- **Outputs:** Sale Marked Closed, admission request created.
- **Owner:** Sales Counsellor
- **Participants:** Counsellor, Parent, Finance Specialist.
- **Workflow:**
  1. Counsellor enters payment references details.
  2. Saves entry, updating lead status to Closed Won.
  3. Triggers admission workflow mapping.
- **Decision Points:**
  - If payment reference is missing or empty -> Block sale closure.
- **Assignments:** Verification assigned to Finance Specialist.
- **Approvals:** Requires Finance verification approval.
- **Notifications:** Finance team alert.
- **Automation:** Auto-admission request generation.
- **History:** Sale closure logs saved.
- **Permissions:** `lead.update`
- **Reports:** Monthly Closed Won sales report.
- **KPIs:** Conversion rate.
- **Business Rules:** Payment must map to valid pricing book catalog item.
- **Edge Cases:** Split payments details routing.
- **Failure Handling:** Put admission status on hold pending finance confirmation.
- **Recovery:** Re-verify payments logs.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `lead`, `payment`, `admission`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/sales/close`

### Process: SAL-012 — Lost Lead
- **Purpose:** Mark lead as lost with final termination reasons.
- **Trigger:** Client declines offer, or consecutive failed contact attempts.
- **Inputs:** Lead ID, Lost reason selections.
- **Outputs:** Lead status marked Closed Lost.
- **Owner:** Sales Counsellor
- **Participants:** Sales Counsellor, Coordinator.
- **Workflow:**
  1. Counsellor chooses Close Lost status.
  2. Selects reason from options registry.
  3. System terminates active follow-up queue tasks.
- **Decision Points:**
  - If lost reason is "Too Expensive" -> Flag lead for future campaign discount lists.
- **Assignments:** None.
- **Approvals:** Coordinator review.
- **Notifications:** None.
- **Automation:** Auto-clear active tasks flags.
- **History:** Lost reason saved to timeline logs.
- **Permissions:** `lead.update`
- **Reports:** Closed Lost Analysis report.
- **KPIs:** Lost leads percentage.
- **Business Rules:** Status is read-only post closure.
- **Edge Cases:** Lead contacts again next day.
- **Failure Handling:** Reactivate lead profile.
- **Recovery:** Lead reactivation workflow.
- **Related BRR Requirement IDs:** BRR-REV-001
- **Related Database Tables:** `lead`, `operational_assignment`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related APIs:** `/api/leads/lost`

### Process: SAL-013 — Lead Reactivation
- **Purpose:** Re-open historical closed lost leads for follow-up.
- **Trigger:** Reactivation campaign trigger or client inbound callback.
- **Inputs:** Inbound inquiry parameters.
- **Outputs:** Qualified active lead status.
- **Owner:** Sales Coordinator
- **Participants:** Coordinator, Sales Counsellor.
- **Workflow:**
  1. System checks historical lead database records.
  2. Changes status from Closed Lost back to Active.
  3. Triggers Lead Assignment workflow.
- **Decision Points:**
  - If previous lost reason was "Do Not Contact" -> Block reactivation.
- **Assignments:** Assigned to counsellor.
- **Approvals:** None.
- **Notifications:** Assignment notifications sent.
- **Automation:** Auto-requeue logic.
- **History:** Reactivation audits logged.
- **Permissions:** `lead.create`
- **Reports:** Reactivated Leads reports.
- **KPIs:** Reactivation conversion index.
- **Business Rules:** Historic logs and interaction notes must remain preserved.
- **Edge Cases:** Original counsellor is no longer active.
- **Failure Handling:** Route to default assignment engine.
- **Recovery:** manual assign.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `lead`, `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/leads/reactivate`

### BPMN Sequence Diagram: Sales Lead Pipeline to Booking
```mermaid
sequenceDiagram
    autonumber
    actor Parent as Parent Client
    actor Counsellor as Sales Counsellor
    actor Coord as Sales Coordinator
    participant System as Sales Engine

    System->>Coord: Auto-assign Inbound Qualified Lead
    Coord->>Counsellor: Rebalance workload & route assignment
    Counsellor->>System: Accept Lead via card widget click
    Counsellor->>Parent: Perform Qualified follow-up callback
    alt Agrees to Demo
        Counsellor->>System: Initiate Demo Booking request
        System-->>Counsellor: Booking confirmed (Slot reserved)
    else Declined / No Intent
        Counsellor->>System: Close Lead as 'Closed Lost' (terminate tasks)
    end
```

---

## 5. Demo Operations

### Process: DEM-001 — Demo Assignment
- **Purpose:** Assign booked demos to suitable tutors.
- **Trigger:** Demo booking created.
- **Inputs:** Demo ID, student grade, target date.
- **Outputs:** Tutor assignment record.
- **Owner:** Demo Coordinator
- **Participants:** Demo Coordinator, Tutor.
- **Workflow:**
  1. Coordinator filters active tutor availability registry.
  2. Matches timezone and subject grade capabilities.
  3. Inserts tutor assignment rows.
- **Decision Points:**
  - If no tutor matches availability -> Escalate to Tutor Manager for temporary assignment override.
- **Assignments:** Assigned to Tutor.
- **Approvals:** None.
- **Notifications:** Tutor widget alert.
- **Automation:** Auto-filter matching rules.
- **History:** Slot logs updated.
- **Permissions:** `demo.manage`
- **Reports:** Booked Tutors lists.
- **KPIs:** Match dispatch lag.
- **Business Rules:** Matching must satisfy subject-specialty credentials verification.
- **Edge Cases:** Last-minute booking.
- **Failure Handling:** Force manual allocation.
- **Recovery:** Tutor replacement logic.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M10
- **Related Database Tables:** `demo`, `tutor`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/demos/assign`

### Process: DEM-002 — Demo Acceptance
- **Purpose:** Tutor confirms demo assignment receipt.
- **Trigger:** Tutor clicks "Accept" on demo card.
- **Inputs:** Assignment ID.
- **Outputs:** Status marked Accepted.
- **Owner:** Tutor
- **Participants:** Tutor, Demo Coordinator.
- **Workflow:**
  1. Tutor opens scheduler widget.
  2. Clicks Accept button.
  3. System saves accept timestamp.
- **Decision Points:**
  - If tutor rejects -> Trigger Tutor Replacement process.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** Coordinator notified of acceptance.
- **Automation:** System registers checklist updates.
- **History:** History logs updated.
- **Permissions:** `workflow.action`
- **Reports:** Tutor acceptance metrics.
- **KPIs:** Acceptance velocity index.
- **Business Rules:** Acceptance must occur within 4 hours of booking notification.
- **Edge Cases:** Network failure.
- **Failure Handling:** Auto-requeue to other available tutors.
- **Recovery:** Coordinator override.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M02
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/demos/accept`

### Process: DEM-003 — Demo Rescheduling
- **Purpose:** Adjust demo time parameters due to client or tutor conflicts.
- **Trigger:** Client or tutor requests schedule change.
- **Inputs:** Demo ID, new date, new time.
- **Outputs:** Updated booking record, cancelled old slot.
- **Owner:** Demo Coordinator
- **Participants:** Coordinator, Parent, Tutor.
- **Workflow:**
  1. Coordinator opens rescheduling form.
  2. Verifies tutor availability for new slot.
  3. Saves changes, updating slot records.
- **Decision Points:**
  - If new time slot is holiday -> Reject reschedule date options.
- **Assignments:** New tutor assignment if original is unavailable.
- **Approvals:** None.
- **Notifications:** Parent and Tutor notified.
- **Automation:** Automatic calendar updates.
- **History:** Reschedule reasons logged.
- **Permissions:** `demo.manage`
- **Reports:** Rescheduled Demos lists.
- **KPIs:** Reschedule frequency indexes.
- **Business Rules:** Maximum of 2 reschedules permitted per lead.
- **Edge Cases:** Reschedule request made < 1 hour before class.
- **Failure Handling:** Block transaction; return limit error.
- **Recovery:** Coordinator manual override.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `demo`, `business_holiday`
- **Related Services:** `CalendarService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/demos/reschedule`

### Process: DEM-004 — Demo Completion
- **Purpose:** Document details of completed demo classes.
- **Trigger:** Class ends.
- **Inputs:** Demo ID, attendance details.
- **Outputs:** Completed status updated.
- **Owner:** Demo Coordinator
- **Participants:** Tutor, Coordinator.
- **Workflow:**
  1. Tutor submits EOD feedback forms.
  2. System changes demo status to Completed.
  3. Dispatches notifications payload.
- **Decision Points:**
  - If student did not join -> Move to Demo Failure.
- **Assignments:** Follow-up assigned to Sales Counsellor.
- **Approvals:** Coordinator sign-off.
- **Notifications:** Counsellor alert.
- **Automation:** System maps next funnel step.
- **History:** Completion status logged.
- **Permissions:** `demo.complete`
- **Reports:** Completed Demos reports.
- **KPIs:** Demo success rate.
- **Business Rules:** Completion logs must be processed same-day.
- **Edge Cases:** Delayed tutor submissions.
- **Failure Handling:** Coordinator manual status updates.
- **Recovery:** DB updates.
- **Related BRR Requirement IDs:** BRR-REV-001
- **Related Database Tables:** `demo`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `TaskRepository.ts`
- **Related APIs:** `/api/demos/complete`

### Process: DEM-005 — Demo Failure
- **Purpose:** Document demo sessions that failed (no-shows, network drops).
- **Trigger:** Class failed.
- **Inputs:** Reason selection, tutor comments.
- **Outputs:** Demo status marked Failed.
- **Owner:** Demo Coordinator
- **Participants:** Tutor, Parent, Coordinator.
- **Workflow:**
  1. Tutor selects Failed status and records reasons.
  2. System flags lead details.
  3. Re-routes item to counsellor for rescheduling checks.
- **Decision Points:**
  - If failure reason is "Parent Absent" -> Schedule callback call.
- **Assignments:** Follow-up assigned to Sales Counsellor.
- **Approvals:** None.
- **Notifications:** Counsellor alert.
- **Automation:** Status updates triggers alert payloads.
- **History:** Failure reason saved to logs.
- **Permissions:** `demo.complete`
- **Reports:** Demo Failures report.
- **KPIs:** No-show rate.
- **Business Rules:** Failed status requires selection of valid reason code.
- **Edge Cases:** Tutor internet failure.
- **Failure Handling:** Schedule replacement demo at no penalty to client.
- **Recovery:** Re-schedule.
- **Related BRR Requirement IDs:** BRR-REV-001
- **Related Database Tables:** `demo`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `TaskRepository.ts`
- **Related APIs:** `/api/demos/fail`

### Process: DEM-006 — Tutor Allocation
- **Purpose:** Resolve matching of tutors profiles to scheduled slots.
- **Trigger:** Matching check by coordinator.
- **Inputs:** Tutor IDs, timezone, grade metrics.
- **Outputs:** Matching tutor confirmed.
- **Owner:** Demo Coordinator
- **Participants:** Coordinator, Tutor.
- **Workflow:**
  1. Check tutor slot allocations maps.
  2. Select tutor with lowest active slot count.
  3. Save matching details.
- **Decision Points:**
  - If matched tutor is near workload cap -> Skip profile matching.
- **Assignments:** Assigned to matched Tutor.
- **Approvals:** Coordinator sign-off.
- **Notifications:** Tutor notified.
- **Automation:** Automated matching engines rules.
- **History:** Allocation logs saved.
- **Permissions:** `demo.manage`
- **Reports:** Tutor allocation metrics.
- **KPIs:** Allocation accuracy index.
- **Business Rules:** Allocation timezone must match target student location timezone settings.
- **Edge Cases:** Match timezone conflicts.
- **Failure Handling:** Force manual check override.
- **Recovery:** Coordinator manual override.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M10
- **Related Database Tables:** `demo`, `tutor`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/tutors/allocate`

### Process: DEM-007 — Parent Feedback
- **Purpose:** Collect client reviews on completed demo sessions.
- **Trigger:** Demo status becomes Completed.
- **Inputs:** Satisfaction ratings, qualitative reviews.
- **Outputs:** Feedback record logged.
- **Owner:** Sales Counsellor
- **Participants:** Parent, Sales Counsellor.
- **Workflow:**
  1. System emails feedback questionnaire link.
  2. Parent fills out review parameters.
  3. Saves results, updating lead metrics.
- **Decision Points:**
  - If ratings score < 3/5 -> Trigger customer support alert.
- **Assignments:** Support ticket assigned.
- **Approvals:** None.
- **Notifications:** Sales Counsellor notification alert.
- **Automation:** Auto-email survey triggers.
- **History:** Feedback logged on lead timeline.
- **Permissions:** `lead.update`
- **Reports:** Parent Satisfaction index.
- **KPIs:** Average feedback score.
- **Business Rules:** Feedback must be requested within 24 hours of class completion.
- **Edge Cases:** Parent ignores survey.
- **Failure Handling:** Set callback task for sales counsellor to check verbally.
- **Recovery:** Manual review inputs.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `lead`, `demo`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related APIs:** `/api/feedback/submit`

### BPMN Sequence Diagram: Demo Allocation and Feedback Loop
```mermaid
sequenceDiagram
    autonumber
    actor Parent as Parent Client
    actor Tutor as Active Tutor
    actor Coord as Demo Coordinator
    participant System as Demo Engine

    Coord->>System: Run Tutor Matching query
    System-->>Coord: Matching Tutor resolved (timezone & grade check)
    Coord->>System: Assign slot to Tutor
    Tutor->>System: Click Accept slot card
    System->>Parent: Broadcast join link calendar alert
    Tutor->>Parent: Conduct Demo class session
    Tutor->>System: Mark class Completed (submit feedback scorecard)
    System->>Parent: Dispatch automated Satisfaction Survey
    Parent->>System: Submit satisfaction score
    alt Score < 3
        System->>Coord: Alert coordinator (Trigger Support complaint registration)
    end
```

---

## 6. Admissions

### Process: ADM-001 — Admission Approval
- **Purpose:** Validate contract terms and payments before student creation.
- **Trigger:** Sale closure Won event.
- **Inputs:** Payment confirmations, package selection.
- **Outputs:** Approved Admission record.
- **Owner:** Admissions Head
- **Participants:** Admissions Head, Finance Specialist, Sales Counsellor.
- **Workflow:**
  1. Specialist checks payments reference registry.
  2. Verifies pricing targets compliance.
  3. Clicks Approve, generating admission entry.
- **Decision Points:**
  - If payment reference is unverified by Finance -> Hold admission approval.
- **Assignments:** Verification assigned to Finance.
- **Approvals:** Requires Admission Head approval.
- **Notifications:** Counsellor and Finance alerts.
- **Automation:** Auto-admission creations scripts.
- **History:** Change timeline updated.
- **Permissions:** `admission.approve`
- **Reports:** Daily Approved Admissions.
- **KPIs:** Admission turnaround velocity.
- **Business Rules:** Contract package terms must match price book items.
- **Edge Cases:** Payment verification delay.
- **Failure Handling:** Block transaction; mark status Pending Verification.
- **Recovery:** Re-verify reference codes.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M05
- **Related Database Tables:** `admission`, `payment`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/admissions/approve`

### Process: ADM-002 — Package Selection
- **Purpose:** Assign package and classes count parameters to student profile.
- **Trigger:** Admission creation.
- **Inputs:** Selected pricing package item details.
- **Outputs:** Enrolled student package mapping.
- **Owner:** Admissions Specialist
- **Participants:** Admissions Specialist, Parent.
- **Workflow:**
  1. Specialist maps student profile inputs (Grade, curriculum).
  2. Selects package from pricing registry catalogs.
  3. Saves configuration.
- **Decision Points:**
  - If package code matches promotional offers -> Verify discount codes.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** None.
- **Automation:** Auto-calculate class count limits.
- **History:** Package log updated.
- **Permissions:** `admission.create`
- **Reports:** Package selections report.
- **KPIs:** Average transaction size.
- **Business Rules:** Packages choices must be selected from active pricing book entries.
- **Edge Cases:** Mixed grade package configurations.
- **Failure Handling:** Block configurations.
- **Recovery:** Select standard standard templates.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `admission`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related APIs:** `/api/admissions/package`

### Process: ADM-003 — Payment Verification
- **Purpose:** Confirm funds deposition in bank registries before student activation.
- **Trigger:** Payment registration submission.
- **Inputs:** Bank receipt files, reference IDs.
- **Outputs:** Payment marked Verified in database.
- **Owner:** Finance Specialist
- **Participants:** Finance Specialist, Coordinator.
- **Workflow:**
  1. Specialist checks bank dashboard.
  2. Matches Reference ID with bank deposits logs.
  3. Clicks Verify in billing table.
- **Decision Points:**
  - If deposit does not match reference ID amount -> Reject verification, create follow-up task.
- **Assignments:** Follow-up assigned to counsellor.
- **Approvals:** Finance verification sign-off.
- **Notifications:** Sales Counsellor alert.
- **Automation:** Auto-update status logs.
- **History:** Verification logged.
- **Permissions:** `payment.verify`
- **Reports:** Verified Payments totals.
- **KPIs:** Reconciliation turnaround time.
- **Business Rules:** Payment verification is mandatory before student activation.
- **Edge Cases:** Interbank settlement delays.
- **Failure Handling:** Keep on Hold; flag warning.
- **Recovery:** Bank statement check.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `payment`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/payments/verify`

### Process: ADM-004 — Academic Handover
- **Purpose:** Deliver student profile details to the Academics department for tutor assignment.
- **Trigger:** Student payment verified.
- **Inputs:** Student profile, grade level, subject requirements, preferred schedule slots.
- **Outputs:** Handed-over status updated, trigger email to Academic Coordinator.
- **Owner:** Admissions Specialist
- **Participants:** Admissions Specialist, Academic Coordinator.
- **Workflow:**
  1. Specialist compiles registration data folder.
  2. Changes admission handover status flags to Academic.
  3. Saves configuration.
- **Decision Points:**
  - If student grade and preferences are missing -> Block handover, alert specialist.
- **Assignments:** Academic setup assigned to Academic Coordinator.
- **Approvals:** None.
- **Notifications:** Coordinator alert.
- **Automation:** Auto-generate Academic task cards.
- **History:** Handover timestamp logged.
- **Permissions:** `admission.approve`
- **Reports:** Handover logs dashboard.
- **KPIs:** Handover processing speed.
- **Business Rules:** Handover must occur within 2 hours of payment verification.
- **Edge Cases:** Student requests last-minute curriculum switch.
- **Failure Handling:** Pause handover; route request to admissions supervisor.
- **Recovery:** Coordinator update.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `admission`, `student`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related APIs:** `/api/admissions/handover`

### Process: ADM-005 — Student Activation
- **Purpose:** Formally activate student logins credentials and permit class scheduler access.
- **Trigger:** Academic handover checklist completes.
- **Inputs:** Allocated tutor ID, verified schedule.
- **Outputs:** Student status marked Active, dashboard access enabled.
- **Owner:** Academic Head
- **Participants:** Academic Head, Student, Parent.
- **Workflow:**
  1. Head checks tutor allocation slots.
  2. Updates student status to Active in database student table.
  3. Dispatches login links and orientation folders.
- **Decision Points:**
  - If tutor assignment is missing or unaccepted -> Block student activation.
- **Assignments:** None.
- **Approvals:** Requires Academic Head sign-off.
- **Notifications:** Orientation email sent to Parent.
- **Automation:** Enable student user logins.
- **History:** Activation status logs saved.
- **Permissions:** `student.activate`
- **Reports:** Active Students database.
- **KPIs:** Onboarding-to-Activation velocity.
- **Business Rules:** Class scheduling is blocked until Student status becomes Active.
- **Edge Cases:** Parent postpones course start date.
- **Failure Handling:** Change activation target date in scheduler calendar settings.
- **Recovery:** Manual adjustment.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `student`, `admission`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related APIs:** `/api/students/activate`

### BPMN Sequence Diagram: Admissions Handover and Student Activation
```mermaid
sequenceDiagram
    autonumber
    actor Sales as Sales Counsellor
    actor Finance as Finance Specialist
    actor Admin as Admissions Specialist
    actor Acad as Academic Head
    participant DB as Postgres Schema

    Sales->>DB: Submit Won Lead payment references
    Finance->>DB: Verify deposits match reference ID (reconciliation)
    DB-->>Admin: Target Payment status marked Verified
    Admin->>DB: Process contract terms (approve admission)
    Admin->>DB: Initiate Academic Handover
    DB-->>Acad: New student handover ticket alert
    Acad->>DB: Assign Tutor & activate Student account
    DB-->>Acad: Student activation complete (Accesses enabled)
```

---

## 7. Academic

### Process: ACA-001 — Tutor Assignment
- **Purpose:** Assign active tutors to students for scheduled class runs.
- **Trigger:** Admission handover completed.
- **Inputs:** Student profile, curriculum, slots preferences.
- **Outputs:** Tutor assignment record.
- **Owner:** Academic Coordinator
- **Participants:** Coordinator, Tutor.
- **Workflow:**
  1. Coordinator filters active tutor slots registry.
  2. Selects tutor with matching specialty credentials and availability.
  3. Inserts assignments data row.
- **Decision Points:**
  - If no matching tutor exists -> Escalate to Tutor Management replacement pipeline.
- **Assignments:** Assigned to Tutor.
- **Approvals:** Coordinator override.
- **Notifications:** Tutor alert.
- **Automation:** Automated slot filter algorithms.
- **History:** Allocation logs saved.
- **Permissions:** `academic.manage`
- **Reports:** Assigned Students report.
- **KPIs:** Tutor assignment precision indexes.
- **Business Rules:** Tutors must hold valid active statuses.
- **Edge Cases:** Timezone discrepancies.
- **Failure Handling:** Manual slot checks override.
- **Recovery:** Reassign.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M10
- **Related Database Tables:** `student`, `tutor`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/academics/assign-tutor`

### Process: ACA-002 — Tutor Acceptance
- **Purpose:** Tutor confirms student assignment and schedule.
- **Trigger:** Assignment request dispatched.
- **Inputs:** Assignment ID.
- **Outputs:** Status marked Accepted in database.
- **Owner:** Tutor
- **Participants:** Tutor, Coordinator.
- **Workflow:**
  1. Tutor checks dashboard work widgets.
  2. Clicks Accept button.
  3. System saves accept timestamp.
- **Decision Points:**
  - If tutor rejects -> Re-assign to next backup candidate.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** Coordinator notified.
- **Automation:** System registers checklist updates.
- **History:** Timeline history update saved.
- **Permissions:** `workflow.action`
- **Reports:** Tutor response metrics.
- **KPIs:** Acceptance velocity index.
- **Business Rules:** Acceptance must occur within 12 hours of allocation.
- **Edge Cases:** Network failure.
- **Failure Handling:** Requeue assignment list.
- **Recovery:** Coordinator manual override.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M02
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/academics/accept-tutor`

### Process: ACA-003 — Class Scheduling
- **Purpose:** Create repeating slots schedule calendar configurations for student.
- **Trigger:** Tutor accepts student assignment.
- **Inputs:** Student preferences, tutor slots calendar.
- **Outputs:** Scheduled class sessions list.
- **Owner:** Academic Coordinator
- **Participants:** Coordinator, Parent, Tutor.
- **Workflow:**
  1. Coordinator aligns student preferred slots with tutor availability.
  2. Inputs repeating weekly slots in scheduling table.
  3. Commits configuration.
- **Decision Points:**
  - If time slots overlap existing bookings -> Reject slots configuration, prompt adjustment.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** Parent and Tutor calendar updates.
- **Automation:** Automatic repeating class generator.
- **History:** Schedule logs saved.
- **Permissions:** `academic.manage`
- **Reports:** Active Weekly Schedules.
- **KPIs:** Scheduling turnaround speed.
- **Business Rules:** Schedules must conform to business calendar working days parameters.
- **Edge Cases:** Mid-week holiday clashes.
- **Failure Handling:** Auto-reschedule holiday slots to next working day.
- **Recovery:** Coordinator manual override.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `business_calendar`, `business_holiday`
- **Related Services:** `CalendarService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/classes/schedule`

### Process: ACA-004 — Attendance
- **Purpose:** Document student and tutor presence in scheduled class sessions.
- **Trigger:** Class session concludes.
- **Inputs:** Class ID, presence parameters (Present, Absent, Late).
- **Outputs:** Class attendance log.
- **Owner:** Tutor
- **Participants:** Tutor, Student, Coordinator.
- **Workflow:**
  1. Tutor logs into class session checklist.
  2. Marks attendance status for student.
  3. Submits log to database class table.
- **Decision Points:**
  - If tutor is absent -> Trigger tutor replacement or class cancel procedures.
- **Assignments:** Handovers assigned to support.
- **Approvals:** None.
- **Notifications:** Coordinator and Parent alerts.
- **Automation:** Auto-reduce student remaining class count totals on verification.
- **History:** Attendance logs updated.
- **Permissions:** `class.attendance`
- **Reports:** Student Attendance reports.
- **KPIs:** Class attendance consistency.
- **Business Rules:** Attendance must be submitted within 30 minutes of class end.
- **Edge Cases:** Student logs off early.
- **Failure Handling:** Flag session details, prompt coordinator review.
- **Recovery:** Coordinator manual adjustment.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `attendance`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/classes/attendance`

### Process: ACA-005 — Progress Review
- **Purpose:** Evaluate student academic performance and draft report cards.
- **Trigger:** 8 class sessions completed.
- **Inputs:** Tutor session feedback, test scores.
- **Outputs:** Progress report card.
- **Owner:** Tutor
- **Participants:** Tutor, Academic Head, Parent.
- **Workflow:**
  1. System triggers review task when student logs 8 sessions.
  2. Tutor completes performance questionnaire scorecard.
  3. Academic Coordinator reviews scorecard and releases report to parent.
- **Decision Points:**
  - If student score drops below threshold -> Recommend curriculum changes or extra sessions.
- **Assignments:** Review assigned to Tutor.
- **Approvals:** Requires Academic Coordinator approval.
- **Notifications:** Parent notified of review.
- **Automation:** Auto-schedule review tasks.
- **History:** Performance scores saved.
- **Permissions:** `academic.review`
- **Reports:** Monthly Student Performance rankings.
- **KPIs:** Report card dispatch speed.
- **Business Rules:** Progress reviews must compile within 3 days of trigger.
- **Edge Cases:** Tutor leaves midway through progress cycle.
- **Failure Handling:** Route review task to replacement tutor.
- **Recovery:** Manager override.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M05
- **Related Database Tables:** `student`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/academics/review`

### Process: ACA-006 — Renewal
- **Purpose:** Prompt client renewals when active class balances run low.
- **Trigger:** Student active class balance reaches 3 sessions remaining.
- **Inputs:** Student ID, current class counts balance.
- **Outputs:** Generated Renewal invoice, follow-up task.
- **Owner:** Sales Counsellor
- **Participants:** Sales Counsellor, Parent, Finance Specialist.
- **Workflow:**
  1. System detects low balance limit.
  2. Creates Renewal invoice draft.
  3. Assigns follow-up task to Sales Counsellor.
- **Decision Points:**
  - If client declines renewal -> Schedule exit review questionnaire.
- **Assignments:** Assigned to counsellor.
- **Approvals:** None.
- **Notifications:** Parent renewal reminders.
- **Automation:** Automated invoice creation.
- **History:** Renewal logs saved.
- **Permissions:** `lead.update`
- **Reports:** Pipeline renewals metrics.
- **KPIs:** Renewal conversion rate.
- **Business Rules:** Balance trigger is exactly 3 active classes.
- **Edge Cases:** Split renewals adjustments.
- **Failure Handling:** Block class scheduling if balance hits 0.
- **Recovery:** Add emergency classes buffer.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `payment`, `admission`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/admissions/renew`

### Process: ACA-007 — Completion
- **Purpose:** Mark student program completed and close active files.
- **Trigger:** Remaining active class balance reaches 0.
- **Inputs:** Final progress review scorecards, certification inputs.
- **Outputs:** Student status marked Completed, closed schedules.
- **Owner:** Academic Head
- **Participants:** Academic Head, Tutor, Student.
- **Workflow:**
  1. Head checks remaining class counts balance.
  2. Verifies EOD evaluation reports.
  3. Updates status to Completed and deactivates schedule slots.
- **Decision Points:**
  - If client requests extension -> Route to Renewal process.
- **Assignments:** None.
- **Approvals:** Requires Academic Head sign-off.
- **Notifications:** Graduation email.
- **Automation:** Auto-expire active schedules.
- **History:** Audit history logs updated.
- **Permissions:** `student.activate`
- **Reports:** Completed Students database.
- **KPIs:** Course completion rates.
- **Business Rules:** Course completions block all further class schedulers updates.
- **Edge Cases:** Delayed tutor attendance logs.
- **Failure Handling:** Re-evaluate balance details.
- **Recovery:** DB corrections.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `student`, `admission`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related APIs:** `/api/students/complete`

---

## 8. Tutor Management

### Process: TUT-001 — Tutor Registration
- **Purpose:** Register approved tutors profile details, subjects specialty, and grade capabilities.
- **Trigger:** Onboarding complete.
- **Inputs:** Tutor name, subjects credentials, timezone, status active.
- **Outputs:** Active tutor entry.
- **Owner:** Tutor Manager
- **Participants:** Tutor, IT Administrator.
- **Workflow:**
  1. HR creates employee profile.
  2. IT flags role as Tutor.
  3. Tutor Manager registers tutor grade maps.
- **Decision Points:**
  - If credentials verification fails -> Terminate onboarding.
- **Assignments:** Assigned to Tutor.
- **Approvals:** Tutor Manager sign-off.
- **Notifications:** None.
- **Automation:** Auto-create availability records.
- **History:** Registry logs updated.
- **Permissions:** `tutor.manage`
- **Reports:** Tutor Specialty registry.
- **KPIs:** Onboarding velocity.
- **Business Rules:** Timezones must conform to standardized ISO identifiers.
- **Edge Cases:** Multi-timezone tutors mapping.
- **Failure Handling:** Fallback to GMT.
- **Recovery:** Manual timezone correction.
- **Related BRR Requirement IDs:** BRR-ORG-001
- **Related Database Tables:** `tutor`, `employee`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/tutors/register`

### Process: TUT-002 — Availability
- **Purpose:** Document tutor availability slot parameters.
- **Trigger:** Weekly setup date schedule.
- **Inputs:** Availability slots registry list.
- **Outputs:** Active availability slots.
- **Owner:** Tutor Manager
- **Participants:** Tutor, Coordinator.
- **Workflow:**
  1. Tutor edits weekly slots calendar grid.
  2. Submits updates.
  3. System matches availability against business calendar holidays.
- **Decision Points:**
  - If slot conflicts with holidays -> Filter and remove slot options.
- **Assignments:** None.
- **Approvals:** Requires coordinator validation.
- **Notifications:** Updates alerts sent to scheduling coordinator.
- **Automation:** Auto-filter invalid days.
- **History:** Slot adjustments logged.
- **Permissions:** `tutor.avail`
- **Reports:** Slot Availability charts.
- **KPIs:** Active tutor slot capacity.
- **Business Rules:** Tutors must keep a minimum of 10 available slots weekly.
- **Edge Cases:** Shift changes mid-week.
- **Failure Handling:** Block new conflicts.
- **Recovery:** Revert slot schedule.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `business_holiday`, `tutor`
- **Related Services:** `CalendarService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/tutors/availability`

### Process: TUT-003 — Workload
- **Purpose:** Audit active slot allocations to prevent overload constraints.
- **Trigger:** Before class scheduling or match assignment.
- **Inputs:** Tutor ID, active slots count.
- **Outputs:** Live workload index.
- **Owner:** Tutor Manager
- **Participants:** Coordinator, Tutor.
- **Workflow:**
  1. Query active assignments for tutor.
  2. Count classes scheduled for today.
  3. Render totals on matching dashboard widget.
- **Decision Points:**
  - If active slots > 30 weekly -> Mark tutor status as "Overload Limit".
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** Coordinator workload alerts.
- **Automation:** Workload calculator checks.
- **History:** Logs saved.
- **Permissions:** `dashboard.department`
- **Reports:** Tutor Workloads Leaderboard.
- **KPIs:** Tutor capacity utilization.
- **Business Rules:** Maximum slot limit is 40 hours weekly.
- **Edge Cases:** Understaffed times.
- **Failure Handling:** Tutor Manager manual extensions.
- **Recovery:** Overtime pay authorization.
- **Related BRR Requirement IDs:** BRR-ORG-014, BRR-ORG-M10
- **Related Database Tables:** `tutor`, `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/tutors/workload`

### Process: TUT-004 — Replacement
- **Purpose:** Replace tutor on student schedule due to leave or resignation.
- **Trigger:** Resignation accepted or leave request approved.
- **Inputs:** Original tutor ID, student list, replacement date.
- **Outputs:** Updated schedules with new tutor allocations.
- **Owner:** Academic Coordinator
- **Participants:** Coordinator, Tutor.
- **Workflow:**
  1. Coordinator pulls active student schedules for tutor.
  2. Run matching algorithm to resolve replacement tutor.
  3. Updates schedule data entries.
- **Decision Points:**
  - If no matching tutor exists -> Re-route matching to Tutor Manager override.
- **Assignments:** New tutor assignment.
- **Approvals:** Coordinator sign-off.
- **Notifications:** Parent and Tutors notified.
- **Automation:** Automatic schedule transfers.
- **History:** Change history logged.
- **Permissions:** `academic.manage`
- **Reports:** Tutor replacements logs.
- **KPIs:** Replacement resolution speed.
- **Business Rules:** Replacement tutor must match original tutor's curriculum specialty.
- **Edge Cases:** Mid-class replacement.
- **Failure Handling:** Cancel class session; add buffer class.
- **Recovery:** Re-schedule.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M08
- **Related Database Tables:** `student`, `tutor`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/tutors/replace`

### Process: TUT-005 — Temporary Tutor Assignment
- **Purpose:** Assign proxy tutor to cover slots during leave periods.
- **Trigger:** Approved tutor leave request.
- **Inputs:** Absent tutor ID, dates range, proxy tutor ID.
- **Outputs:** Temporary acting slots updates in database.
- **Owner:** Tutor Manager
- **Participants:** Coordinator, Tutor, Proxy Tutor.
- **Workflow:**
  1. Tutor Manager selects dates range.
  2. Matches proxy availability slots.
  3. Inserts temporary acting database mappings.
- **Decision Points:**
  - If proxy date end exceeds leave bounds -> Block action.
- **Assignments:** Proxy assignments.
- **Approvals:** Requires Manager signature.
- **Notifications:** Proxy active warning alerts.
- **Automation:** Auto-expire proxy mappings on end date.
- **History:** Proxy activity logs.
- **Permissions:** `tutor.manage`
- **Reports:** Active Proxy listings.
- **KPIs:** Proxy coverage rates.
- **Business Rules:** Temporary role assignments must have auto-expire caps.
- **Edge Cases:** Proxy absent on leave dates.
- **Failure Handling:** Cancel slots, notify coordinator.
- **Recovery:** manual assign.
- **Related BRR Requirement IDs:** BRR-ORG-M07, BRR-ORG-M08
- **Related Database Tables:** `temporary_acting_assignment`
- **Related Services:** `DelegationService.ts`
- **Related Repositories:** `TemporaryActingAssignmentRepository.ts`
- **Related APIs:** `/api/tutors/delegate`

### Process: TUT-006 — Performance Review
- **Purpose:** Evaluate tutor teaching quality, satisfaction scores, and parent reviews.
- **Trigger:** End of Quarter.
- **Inputs:** Class completion counts, student progress scores, parent ratings.
- **Outputs:** Quarterly evaluation scorecard.
- **Owner:** Tutor Manager
- **Participants:** Tutor Manager, Tutor.
- **Workflow:**
  1. Fetch completed class stats and survey feedback logs.
  2. Compile scorecard.
  3. Conduct evaluation meeting.
- **Decision Points:**
  - If rating is < 3.5/5 -> Implement Performance Improvement Plan (PIP).
- **Assignments:** Retraining modules.
- **Approvals:** Sign-off by Tutor Manager.
- **Notifications:** None.
- **Automation:** Auto-compilation scripts.
- **History:** Reviews archived.
- **Permissions:** `tutor.manage`
- **Reports:** Tutor performance dashboard.
- **KPIs:** Average tutor rating.
- **Business Rules:** Evaluation metrics must use verified database records only.
- **Edge Cases:** Small class size sample bias.
- **Failure Handling:** Adjust weights based on total class hours.
- **Recovery:** None.
- **Related BRR Requirement IDs:** BRR-ORG-014, BRR-ORG-M09
- **Related Database Tables:** `tutor`
- **Related Services:** `OperationalDashboardService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/tutors/review`

---

## 9. Finance

### Process: FIN-001 — Invoice Generation
- **Purpose:** Generate invoice documents for pricing package selections or renewals.
- **Trigger:** Enrolment package selection or renewal trigger.
- **Inputs:** Client ID, package details, discounts.
- **Outputs:** Generated Invoice PDF, payment link.
- **Owner:** Finance Specialist
- **Participants:** Finance Specialist, Parent.
- **Workflow:**
  1. Specialist enters discount parameters (if any).
  2. System calculates amount based on price book configuration.
  3. Saves invoice and emails link to parent.
- **Decision Points:**
  - If discount exceeds standard limits -> Route invoice to approval queue first.
- **Assignments:** Approval assigned to Sales Head.
- **Approvals:** Requires Sales Head approval.
- **Notifications:** Parent invoice email.
- **Automation:** Automated invoice creation.
- **History:** Invoice entries saved.
- **Permissions:** `invoice.create`
- **Reports:** Invoices Outstanding report.
- **KPIs:** Billing cycle speed.
- **Business Rules:** Invoices must strictly align with verified price book items.
- **Edge Cases:** Package modifications after print.
- **Failure Handling:** Void invoice, generate revised document.
- **Recovery:** manual invoice creation.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M05
- **Related Database Tables:** `payment`, `operational_approval`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/billing/invoice`

### Process: FIN-002 — Payment Collection
- **Purpose:** Record payment inputs details from clients.
- **Trigger:** Parent pays invoice.
- **Inputs:** Deposit reference ID, banking receipt file, payment mode.
- **Outputs:** Payment row marked Submitted.
- **Owner:** Sales Counsellor
- **Participants:** Parent, Counsellor.
- **Workflow:**
  1. Counsellor receives payment copy.
  2. Inputs transaction reference in payments table.
  3. Saves configurations.
- **Decision Points:**
  - If deposit reference ID is missing -> Block transaction.
- **Assignments:** Verification task routed to Finance Specialist.
- **Approvals:** None.
- **Notifications:** Finance alert.
- **Automation:** Auto-update lead status flags.
- **History:** Payment logs updated.
- **Permissions:** `payment.submit`
- **Reports:** Daily Collection reports.
- **KPIs:** Collection velocity.
- **Business Rules:** Payment status becomes Submitted, awaiting reconciliation.
- **Edge Cases:** Installment payments.
- **Failure Handling:** Save installment row, update outstanding balance variables.
- **Recovery:** manual ledger adjustment.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `payment`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/billing/collect`

### Process: FIN-003 — Reminder Workflow
- **Purpose:** Dispatch automated notifications for outstanding invoices.
- **Trigger:** Invoice due date parameters.
- **Inputs:** Invoice status Unpaid, due dates.
- **Outputs:** Reminder messages sent.
- **Owner:** Finance Coordinator
- **Participants:** Parent, Finance Specialist.
- **Workflow:**
  1. System checks due dates database records daily.
  2. If due date elapsed -> Trigger reminder alert.
  3. Sends SMS/Email alerts automatically.
- **Decision Points:**
  - If unpaid > 7 days past due -> Move lead status to Suspended, assign follow-up.
- **Assignments:** Follow-up assigned to counsellor.
- **Approvals:** None.
- **Notifications:** Parent warning notification.
- **Automation:** Automated email schedulers.
- **History:** Alert logs archived.
- **Permissions:** `invoice.manage`
- **Reports:** Aged Receivables report.
- **KPIs:** Collection compliance index.
- **Business Rules:** Reminders must satisfy grace period checks.
- **Edge Cases:** Client disputes bill.
- **Failure Handling:** Put invoice status on "Hold" pending resolution.
- **Recovery:** Coordinator override.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `payment`
- **Related Services:** `CalendarService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/billing/remind`

### Process: FIN-004 — Verification (Existing)
- **Purpose:** Audit deposit references against bank statement logs (Reconciliation).
- **Trigger:** Payment registered by Sales.
- **Inputs:** Payment records, bank statement deposits logs.
- **Outputs:** Payment status marked Completed.
- **Owner:** Finance Head
- **Participants:** Finance Specialist, Admissions Specialist.
- **Workflow:**
  1. Specialist matches deposit record with bank timeline.
  2. Clicks Verify in billing table.
  3. System triggers Admission approval steps.
- **Decision Points:**
  - If reference is invalid -> Mark Rejected, return alert.
- **Assignments:** Reassignment.
- **Approvals:** Finance Head sign-off.
- **Notifications:** Sales Counsellor alert.
- **Automation:** Auto-admission creations scripts.
- **History:** Change timeline updated.
- **Permissions:** `payment.verify`
- **Reports:** Reconciled payments.
- **KPIs:** Reconciliation turnaround speed.
- **Business Rules:** Student classes remain blocked until payment is marked Completed.
- **Edge Cases:** Cash payments verification.
- **Failure Handling:** Block transaction; mark status Rejected.
- **Recovery:** Bank lookup.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `payment`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/payments/verify`

### Process: FIN-005 — Refund
- **Purpose:** Process package cancellations and issue refunds.
- **Trigger:** Approved refund request form.
- **Inputs:** Admission ID, refund reason, refund amount.
- **Outputs:** Voided admissions, refund transaction logs.
- **Owner:** Finance Head
- **Participants:** Parent, Finance Head, CEO.
- **Workflow:**
  1. Specialist drafts refund breakdown sheet.
  2. Routes package to CEO for signatures.
  3. Executes banking transfer and voids student activation.
- **Decision Points:**
  - If refund amount exceeds remaining active class balance value -> Block transaction.
- **Assignments:** None.
- **Approvals:** Requires CEO and Finance Head signatures.
- **Notifications:** Parent transaction receipt email.
- **Automation:** Auto-deactivate schedule slots.
- **History:** Refund audits logged.
- **Permissions:** `refund.execute`
- **Reports:** Monthly Refunds log.
- **KPIs:** Refund speed metrics.
- **Business Rules:** Refunds must subtract administrative fees (10%).
- **Edge Cases:** Chargeback disputes.
- **Failure Handling:** Hold account access, flag alert.
- **Recovery:** Bank dispute resolution console.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M05
- **Related Database Tables:** `payment`, `admission`, `student`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/billing/refund`

### Process: FIN-006 — Outstanding Recovery
- **Purpose:** Recover pending balances from active installment admissions.
- **Trigger:** Installment due date checker.
- **Inputs:** Admission installment schedule database rows.
- **Outputs:** Recovery status report.
- **Owner:** Finance Head
- **Participants:** Finance Specialist, Sales Counsellor.
- **Workflow:**
  1. Scheduler checks monthly installment due logs.
  2. If due, creates collection follow-up assignment.
  3. Assigns task to original counsellor.
- **Decision Points:**
  - If client defaults > 15 days -> Route task to supervisor for collections agency.
- **Assignments:** Assigned to Sales Counsellor.
- **Approvals:** None.
- **Notifications:** Alert sent.
- **Automation:** Scheduled due date cron.
- **History:** Recovery actions logged.
- **Permissions:** `invoice.manage`
- **Reports:** Receivables collection reports.
- **KPIs:** Recovered percentage index.
- **Business Rules:** Recovery actions must log contact notes to customer history.
- **Edge Cases:** Client files bankruptcy.
- **Failure Handling:** Write-off balance, archive student profile.
- **Recovery:** CEO write-off approval.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `payment`, `admission`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/billing/recover`

### BPMN Sequence Diagram: Billing Reconciliation and Admission Handover
```mermaid
sequenceDiagram
    autonumber
    actor Parent as Parent Client
    actor Counsellor as Sales Counsellor
    actor Finance as Finance Specialist
    participant System as Billing Engine

    Parent->>Counsellor: Provide payment deposit reference
    Counsellor->>System: Register Payment log (Submitted)
    System->>Finance: Route verification assignment card
    Finance->>System: Check bank deposit matches reference ID
    alt Match verified
        Finance->>System: Click Verify Payment
        System->>System: Mark Payment Completed & trigger Admission Approval
        System-->>Parent: Email Payment Receipt confirmation
    else Discrepancy detected
        Finance->>System: Click Reject Payment
        System->>Counsellor: Alert sales counsellor (Re-verify callback)
    end
```

---

## 10. Customer Support

### Process: SUP-001 — Complaint Registration (Existing)
- **Purpose:** Document client feedback, complaints, and ticket allocation.
- **Trigger:** Parent reports issue via portal or call.
- **Inputs:** Complaint details, category (Academic/Billing), priority.
- **Outputs:** Active ticket entry, task assignment.
- **Owner:** Support Head
- **Participants:** Support Executive, Assignee.
- **Workflow:**
  1. Executive enters complaint parameters in support interface.
  2. Saves entry, generating complaint ticket ID.
  3. Routes assignment task row to target specialist.
- **Decision Points:**
  - If category is Academic -> Assign ticket to Academic Coordinator.
- **Assignments:** Assigned to specialist.
- **Approvals:** None.
- **Notifications:** Assignee alert.
- **Automation:** SLA timers start automatically.
- **History:** Ticket history created.
- **Permissions:** `complaint.manage`
- **Reports:** Daily Tickets summaries.
- **KPIs:** First response speed.
- **Business Rules:** Critical priority complaints require resolution within 4 hours.
- **Edge Cases:** Multi-category complaints.
- **Failure Handling:** Coordinator manual allocation.
- **Recovery:** Support Head override.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-013
- **Related Database Tables:** `complaint`, `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/support/ticket`

### Process: SUP-002 — Assignment
- **Purpose:** Assign support ticket to specialist with lowest workload.
- **Trigger:** Ticket created.
- **Inputs:** Ticket ID, specialist profiles list.
- **Outputs:** Active operational assignment record.
- **Owner:** Support Coordinator
- **Participants:** Coordinator, Specialist.
- **Workflow:**
  1. Coordinator checks active workloads leaderboards.
  2. Selects specialist with lowest load index.
  3. Inserts assignment rows.
- **Decision Points:**
  - If all specialists exceed capacity caps -> Assign to Support Coordinator.
- **Assignments:** Assigned to Specialist.
- **Approvals:** None.
- **Notifications:** Specialist dashboard alert.
- **Automation:** Smart auto-routing based on loads.
- **History:** Log assignment details.
- **Permissions:** `complaint.manage`
- **Reports:** Specialist workloads report.
- **KPIs:** Assignment dispatch speed (Target: < 10 minutes).
- **Business Rules:** Tutors or sales profiles cannot receive support tickets.
- **Edge Cases:** Specialist on break dates.
- **Failure Handling:** Auto-requeue to Coordinator.
- **Recovery:** manual assign.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M10
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/support/assign`

### Process: SUP-003 — Investigation
- **Purpose:** Analyze problem parameters and log solution drafts.
- **Trigger:** Specialist accepts ticket.
- **Inputs:** Ticket notes, system logs, class timelines.
- **Outputs:** Investigation notes, proposed resolution sheet.
- **Owner:** Support Specialist
- **Participants:** Specialist, Tutor (if academic), Client.
- **Workflow:**
  1. Specialist reviews class recordings or billing records.
  2. Calls parent to check details.
  3. Records findings in ticket comments registry.
- **Decision Points:**
  - If billing error is verified -> Forward to Finance refund pipeline.
- **Assignments:** Review tasks assigned to tutor if required.
- **Approvals:** None.
- **Notifications:** None.
- **Automation:** System registers investigation steps.
- **History:** Log notes to ticket history timeline.
- **Permissions:** `complaint.manage`
- **Reports:** Investigations list.
- **KPIs:** Investigation processing speed.
- **Business Rules:** Investigation notes are strictly internal and hidden from parents views.
- **Edge Cases:** Parent unresponsive.
- **Failure Handling:** Close ticket as unresolved post 3 call attempts.
- **Recovery:** manual reopen.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M08
- **Related Database Tables:** `complaint`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related APIs:** `/api/support/investigate`

### Process: SUP-004 — Resolution
- **Purpose:** Apply corrective action and resolve client complaint.
- **Trigger:** Investigation complete.
- **Inputs:** Resolution codes (e.g. Schedule Change, Refund, Tutor Swap).
- **Outputs:** Ticket marked Resolved, completed assignments.
- **Owner:** Support Specialist
- **Participants:** Specialist, Parent, Coordinator.
- **Workflow:**
  1. Specialist applies fix in database settings (e.g. adjusts slot, processes credit).
  2. Calls parent to confirm satisfaction.
  3. Marks ticket status as Resolved.
- **Decision Points:**
  - If parent remains dissatisfied -> Keep ticket open, route to Escalation.
- **Assignments:** None.
- **Approvals:** Requires Support Head sign-off on resolution notes.
- **Notifications:** Parent resolution confirmation email.
- **Automation:** Auto-update status logs.
- **History:** Resolution details archived.
- **Permissions:** `complaint.manage`
- **Reports:** Resolved Tickets metrics.
- **KPIs:** First Contact Resolution (FCR) rate.
- **Business Rules:** Resolution actions must map to verified classification codes.
- **Edge Cases:** Client requests additional free classes.
- **Failure Handling:** Block transaction; route to Support Head review.
- **Recovery:** Supervisor override.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M02
- **Related Database Tables:** `complaint`, `operational_assignment`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/support/resolve`

### Process: SUP-005 — Escalation
- **Purpose:** Escalate tickets past SLA due targets to supervisor.
- **Trigger:** Ticket unresolved > 24 hours.
- **Inputs:** Active ticket ID, SLA due parameters.
- **Outputs:** Ticket marked Escalated, routed to Support Head.
- **Owner:** Support Head
- **Participants:** Coordinator, Support Head, CEO.
- **Workflow:**
  1. System checks ticket SLA timestamps hourly.
  2. If due time passed -> Changes status to Escalated.
  3. Reassigns assignment row directly to Support Head.
- **Decision Points:**
  - If Support Head does not resolve within 12 hours -> Auto-escalate to CEO.
- **Assignments:** Assigned to Support Head.
- **Approvals:** Requires Support Head sign-off.
- **Notifications:** Alert notification sent.
- **Automation:** System auto-escalation triggers.
- **History:** Escalation audits logged.
- **Permissions:** `system.override`
- **Reports:** Escalated Tickets list.
- **KPIs:** Escalation resolution velocity.
- **Business Rules:** Escalated tickets block all general specialist updates.
- **Edge Cases:** Specialist forgets to log resolution before leaving.
- **Failure Handling:** Support Head manual status updates.
- **Recovery:** Re-sync timeline logs.
- **Related BRR Requirement IDs:** BRR-ORG-013, BRR-ORG-M06
- **Related Database Tables:** `complaint`, `operational_assignment`
- **Related Services:** `EscalationService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/support/escalate`

### Process: SUP-006 — Closure
- **Purpose:** Close verified resolved support tickets.
- **Trigger:** Parent confirms resolution satisfaction, or 48 hours post-resolution without dispute.
- **Inputs:** Resolved ticket ID.
- **Outputs:** Ticket status marked Closed, closed ticket files.
- **Owner:** Support Head
- **Participants:** Coordinator, Specialist.
- **Workflow:**
  1. Coordinator reviews resolved ticket notes.
  2. Changes status from Resolved to Closed in database complaint table.
  3. Archiving folder.
- **Decision Points:**
  - If client disputes resolution -> Reopen ticket and route to Investigation.
- **Assignments:** None.
- **Approvals:** Coordinator signature.
- **Notifications:** Parent feedback survey email.
- **Automation:** Auto-close resolved tickets after 48 hours.
- **History:** Final closure logged.
- **Permissions:** `complaint.manage`
- **Reports:** Monthly Support metrics summaries.
- **KPIs:** Customer Satisfaction Score (CSAT).
- **Business Rules:** Closed tickets are read-only and cannot be updated.
- **Edge Cases:** Client contacts again next week on same topic.
- **Failure Handling:** Create new linked ticket in registry.
- **Recovery:** none.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M08
- **Related Database Tables:** `complaint`
- **Related Services:** `LeadService.ts`
- **Related Repositories:** `LeadRepository.ts`
- **Related APIs:** `/api/support/close`

---

## 11. Platform Management

### Process: PLT-001 — Database Migration Deployments (Existing)
- **Purpose:** Apply schema modifications and database structural changes to production.
- **Trigger:** System release deploy pipeline hook.
- **Inputs:** SQL migration scripts, local credentials.
- **Outputs:** Production Postgres schema updated, PostgREST cache reloaded.
- **Owner:** DevOps Administrator
- **Participants:** DevOps Engineer, Database Administrator.
- **Workflow:**
  1. SQL script committed to local migration registry.
  2. `supabase db push` executed in staging.
  3. Staging tests verified -> push to production.
- **Decision Points:**
  - If migration fails due to duplicate object triggers -> Rollback transaction.
- **Approvals:** DevOps Admin deployment sign-off.
- **Assignments:** None.
- **Notifications:** Deployment status Slack alerts.
- **Automation:** Pre-deployment staging checks automatically run.
- **Business Rules:** Migrations must be 100% idempotent. No `DROP` commands permitted on production data columns.
- **Permissions:** `db.deploy`
- **Reports:** Migration deployment log.
- **KPIs:** Deploy success rate.
- **Edge Cases:** Database locked by long-running transactions.
- **Failure Handling:** Execute transaction abort and restore schema.
- **Recovery:** Run migration file manually in database query editor.
- **Related BRR Requirement IDs:** BRR-ORG-007
- **Related Database Tables:** None.
- **Related Services:** None.
- **Related Repositories:** None.
- **Related APIs:** `/api/platform/migrate`

### Process: PLT-002 — Authentication
- **Purpose:** Gate user login access profiles.
- **Trigger:** Auth credentials verification request.
- **Inputs:** Credentials, email, password.
- **Outputs:** JWT token session keys.
- **Owner:** IT Administrator
- **Participants:** Employee, IT Administrator.
- **Workflow:**
  1. User enters login details.
  2. Supabase Auth checks credentials.
  3. System parses user account map, updates timeline registry.
- **Decision Points:**
  - If user account status is Disabled -> Reject login request.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** Late login notifications if appropriate.
- **Automation:** Token verification routines.
- **History:** Log presence changes.
- **Permissions:** `authenticated`
- **Reports:** Logins audit reports.
- **KPIs:** Login puncture accuracy.
- **Business Rules:** Session tokens expire after 24 hours of inactivity.
- **Edge Cases:** Login lockout locks.
- **Failure Handling:** Return authentication failure code.
- **Recovery:** IT admin reset password tool.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-003
- **Related Database Tables:** `user_account`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/auth/login`

### Process: PLT-003 — Authorization
- **Purpose:** Evaluate employee capability rights before executing actions.
- **Trigger:** Service action query.
- **Inputs:** Employee ID, permission code.
- **Outputs:** Access decision Boolean (Allowed/Denied).
- **Owner:** IT Administrator
- **Participants:** Employee, Services layers.
- **Workflow:**
  1. Performer invokes service action.
  2. System resolves primary role mapping.
  3. Queries permission matrix to verify if role possesses capability code.
- **Decision Points:**
  - If capability is missing -> Reject action, log security violation.
- **Assignments:** None.
- **Approvals:** CEO override checks.
- **Notifications:** None.
- **Automation:** RBAC evaluation pipelines.
- **History:** Security violations logged.
- **Permissions:** `authenticated`
- **Reports:** Security violations logs.
- **KPIs:** Gate latency time.
- **Business Rules:** Standard employees cannot assign work outside their reporting managers hierarchies.
- **Edge Cases:** Temporary acting roles checks.
- **Failure Handling:** Block action; throw "Governance Error".
- **Recovery:** None.
- **Related BRR Requirement IDs:** BRR-ORG-002, BRR-ORG-M08
- **Related Database Tables:** `employee_role`, `role`, `permission`
- **Related Services:** `AccessControlService.ts`
- **Related Repositories:** `RoleRepository.ts`
- **Related APIs:** `/api/auth/authorize`

### Process: PLT-004 — Role Assignment
- **Purpose:** Assign role profiles to employee registries.
- **Trigger:** Promotion or onboarding workflow.
- **Inputs:** Employee ID, role ID, primary flag status.
- **Outputs:** Role map row in database.
- **Owner:** HR Head
- **Participants:** HR Specialist, Employee, CEO.
- **Workflow:**
  1. HR Specialist selects target employee.
  2. Asserts target role is active.
  3. Inserts `employee_role` record in mapping table.
- **Decision Points:**
  - If new role is primary -> Set old role primary flags to false.
- **Assignments:** Assigned to HR.
- **Approvals:** Requires CEO override sign-off.
- **Notifications:** Employee notified.
- **Automation:** Instant permissions synchronization.
- **History:** Log role update.
- **Permissions:** `role.assign`
- **Reports:** Roles audit database.
- **KPIs:** Role setup turnaround.
- **Business Rules:** Role assignments must comply with active designations structural matrices.
- **Edge Cases:** Role updates during active classes scheduling.
- **Failure Handling:** Block update, log error.
- **Recovery:** HR backdating tools.
- **Related BRR Requirement IDs:** BRR-ORG-002, BRR-ORG-M08
- **Related Database Tables:** `employee_role`, `role`
- **Related Services:** `AccessControlService.ts`
- **Related Repositories:** `EmployeeRoleRepository.ts`
- **Related APIs:** `/api/roles/assign`

### Process: PLT-005 — Hierarchy Changes
- **Purpose:** Update employee-to-manager reporting relationships.
- **Trigger:** Restructuring decision or promotions.
- **Inputs:** Employee ID, manager ID, effective date.
- **Outputs:** Reporting relationship record, updated managers hierarchies.
- **Owner:** HR Head
- **Participants:** HR Specialist, Employee, Manager, CEO.
- **Workflow:**
  1. Specialist enters employee transfer target manager.
  2. System checks for circular dependencies paths.
  3. Inserts `reporting_relationship` record.
- **Decision Points:**
  - If circular loop is detected -> Abort transaction, return loop error.
- **Assignments:** Work queue checkups.
- **Approvals:** Requires HR Head approval.
- **Notifications:** Manager alert.
- **Automation:** Auto-reroute pending approvals queues to new manager.
- **History:** Log hierarchy change.
- **Permissions:** `hierarchy.update`
- **Reports:** Structural Hierarchy metrics.
- **KPIs:** Restructuring latency.
- **Business Rules:** Old reporting records are marked inactive, preserving historic paths logs.
- **Edge Cases:** Manager absent during restructuring.
- **Failure Handling:** Rollback transaction.
- **Recovery:** manual change.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-M08
- **Related Database Tables:** `reporting_relationship`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/hierarchy/update`

### Process: PLT-006 — Notifications
- **Purpose:** Dispatch alerts to unified toast and email recipients.
- **Trigger:** System event hook (e.g. task assigned).
- **Inputs:** Notification payload, recipients IDs list.
- **Outputs:** Saved notification records, sent email logs.
- **Owner:** IT Administrator
- **Participants:** System services layers.
- **Workflow:**
  1. Service triggers event.
  2. Notification manager inserts rows in notification table.
  3. Maps targets to recipients IDs.
- **Decision Points:**
  - If recipient profile has notifications muted -> Skip email, log toast only.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** Automatic dispatch.
- **Automation:** System broadcast engines.
- **History:** Logs saved.
- **Permissions:** `authenticated`
- **Reports:** Notification volumes list.
- **KPIs:** Delivery speed index.
- **Business Rules:** Private personal data must be filtered from notification payloads.
- **Edge Cases:** System network drop.
- **Failure Handling:** Queue notifications in local storage; retry on connection reconnect.
- **Recovery:** manual check alerts.
- **Related BRR Requirement IDs:** BRR-ORG-004
- **Related Database Tables:** `notification`, `notification_recipient`
- **Related Services:** `WorkQueueService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/notifications/dispatch`

### Process: PLT-007 — Audit Events
- **Purpose:** Document immutable platform mutation logs for security checks.
- **Trigger:** EventBus trigger event payload.
- **Inputs:** Performer ID, entity type, action description, metadata.
- **Outputs:** Immutable audit row in history table.
- **Owner:** IT Administrator
- **Participants:** All service agents.
- **Workflow:**
  1. Service triggers event.
  2. EventBus maps parameters.
  3. Inserts row into history table.
- **Decision Points:**
  - If action is structural realignment -> Raise alert logs level to Critical.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** None.
- **Automation:** Automatic interceptors.
- **History:** Saved to history table.
- **Permissions:** `system.audit`
- **Reports:** Audit Trails logs.
- **KPIs:** Log write latency.
- **Business Rules:** Audit history rows are strictly immutable. No update/delete commands are permitted on history table.
- **Edge Cases:** Concurrent logs write locks.
- **Failure Handling:** Re-route to server system logs file.
- **Recovery:** Re-sync database tables.
- **Related BRR Requirement IDs:** BRR-ORG-005, BRR-ORG-M08
- **Related Database Tables:** `history`
- **Related Services:** `DailyOperationsService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/audit/logs`

### Process: PLT-008 — Deployment
- **Purpose:** Deploy codebase code configurations updates to server nodes.
- **Trigger:** Git commit hook on release branches.
- **Inputs:** Compiled javascript bundle files, static assets.
- **Outputs:** Updated production web server.
- **Owner:** DevOps Administrator
- **Participants:** DevOps Engineer, QA Analyst.
- **Workflow:**
  1. Build code locally: `npm run build`.
  2. Staging QA run checks.
  3. Switch traffic pointers to new server nodes.
- **Decision Points:**
  - If build process fails typescript compilation checks -> Abort deployment.
- **Assignments:** None.
- **Approvals:** Requires DevOps Administrator confirmation.
- **Notifications:** Team Slack alerts.
- **Automation:** CI/CD build scripts.
- **History:** Log deployment version indexes.
- **Permissions:** `system.deploy`
- **Reports:** Code compile outputs report.
- **KPIs:** Deployment downtime index.
- **Business Rules:** Code deployments must achieve 100% green compilation checks.
- **Edge Cases:** Live users active sessions during deployment.
- **Failure Handling:** Revert web traffic pointers to previous stable builds.
- **Recovery:** Manual rollback.
- **Related BRR Requirement IDs:** BRR-ORG-007, BRR-ORG-M08
- **Related Database Tables:** None.
- **Related Services:** None.
- **Related Repositories:** None.
- **Related APIs:** `/api/platform/deploy`

---

## 12. Operations

### Process: OPS-001 — Daily Workforce Monitoring
- **Purpose:** Check attendance log velocities and checklist completion statuses in real-time.
- **Trigger:** Start of working hours daily.
- **Inputs:** Checked-in employees registry.
- **Outputs:** Live attendance status updates list.
- **Owner:** Operations Manager
- **Participants:** Operations Manager, HR Specialist.
- **Workflow:**
  1. Manager checks live attendance map widget.
  2. Audits if checked-in employees have updated their EOD objectives checklist.
  3. Follows up on missing logs.
- **Decision Points:**
  - If employee has checked in but is idle > 3 hours -> Trigger inactivity warning.
- **Assignments:** Task assigned to Supervisor to follow up.
- **Approvals:** None.
- **Notifications:** Manager alerts.
- **Automation:** Idle presence monitoring checks.
- **History:** Audits logged.
- **Permissions:** `dashboard.organization`
- **Reports:** Daily Attendance log reviews.
- **KPIs:** Shift compliance rate.
- **Business Rules:** Dashboard views are restricted to capability permissions dashboard.organization.
- **Edge Cases:** Offline work.
- **Failure Handling:** HR manual overrides.
- **Recovery:** Re-sync logs.
- **Related BRR Requirement IDs:** BRR-ORG-M01, BRR-ORG-M09
- **Related Database Tables:** `attendance`, `daily_objective`
- **Related Services:** `DailyOperationsService.ts`, `OperationalDashboardService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/operations/attendance-monitor`

### Process: OPS-002 — Assignment Monitoring
- **Purpose:** Audit active tasks queues completion speed and overdue counts.
- **Trigger:** Automated hourly checklist.
- **Inputs:** Active assignments logs list.
- **Outputs:** Overdue task count alerts.
- **Owner:** Operations Manager
- **Participants:** Manager, Employee.
- **Workflow:**
  1. System checks SLA margins of active assignments.
  2. Aggregates counts on dashboard.
  3. Highlights breach warnings.
- **Decision Points:**
  - If SLA has breached -> Move assignment status to Escalated.
- **Assignments:** Escalated task backup reassignments.
- **Approvals:** None.
- **Notifications:** Escalation alarms sent to supervisors.
- **Automation:** Auto-escalation checks.
- **History:** Change history logged.
- **Permissions:** `dashboard.organization`
- **Reports:** Aged Workloads reports.
- **KPIs:** Escalated assignments totals.
- **Business Rules:** SLA timeouts are: Critical = 4h, High = 24h, Normal = 72h.
- **Edge Cases:** Date configurations anomalies.
- **Failure Handling:** Manual checklist checks.
- **Recovery:** Reset SLA.
- **Related BRR Requirement IDs:** BRR-ORG-013, BRR-ORG-M06
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `EscalationService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/operations/assignments-monitor`

### Process: OPS-003 — Operational Health Review
- **Purpose:** Analyze live metrics totals for revenue, admissions, and demo conversions.
- **Trigger:** Start of evening review.
- **Inputs:** Live Revenue aggregate values, admissions metrics.
- **Outputs:** Operations health metrics scorecard.
- **Owner:** Operations Manager
- **Participants:** CEO, Operations Manager.
- **Workflow:**
  1. Manager checks live indicators aggregates.
  2. Compares velocities against weekly targets.
  3. Outlines bottleneck areas to CEO.
- **Decision Points:**
  - If daily admissions volume drops > 25% -> Propose discount campaigns changes.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** None.
- **Automation:** Auto-aggregations.
- **History:** Snapshots saved.
- **Permissions:** `dashboard.organization`
- **Reports:** Operational Health summary report.
- **KPIs:** Conversion velocities.
- **Business Rules:** Reports metrics must utilize verified completed transactions database logs.
- **Edge Cases:** Delayed reconciliation inputs.
- **Failure Handling:** Exclude unverified deposits.
- **Recovery:** Reconciliation run.
- **Related BRR Requirement IDs:** BRR-ORG-014, BRR-ORG-M09
- **Related Database Tables:** `payment`, `admission`, `demo`
- **Related Services:** `OperationalDashboardService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/operations/health`

### Process: OPS-004 — Approval Queue
- **Purpose:** Process pending multi-level workflow approvals requests.
- **Trigger:** Submission of request (e.g. pricing override, lead refund).
- **Inputs:** Approval ID, performer ID.
- **Outputs:** Approved/Rejected status updates.
- **Owner:** Operations Manager
- **Participants:** Approver (Manager/CEO), Initiator.
- **Workflow:**
  1. Approver opens approvals queue widget.
  2. Reviews details and remarks.
  3. Clicks Approve or Reject.
- **Decision Points:**
  - If approver is not active node in chain -> Reject action, return authorization error.
- **Assignments:** Assigned to next node in chain.
- **Approvals:** Requires Approver signature.
- **Notifications:** Initiator notified of outcome.
- **Automation:** Chain advancement triggers.
- **History:** Log step completions.
- **Permissions:** `workflow.action`
- **Reports:** Pending Approvals logs.
- **KPIs:** Approval dispatch latency.
- **Business Rules:** CEO override can finalize any pending chain step.
- **Edge Cases:** Parallel approver conflicts.
- **Failure Handling:** Block transaction; return error warning.
- **Recovery:** CEO manual override.
- **Related BRR Requirement IDs:** BRR-ORG-012, BRR-ORG-M05
- **Related Database Tables:** `operational_approval`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/approvals/process`

### Process: OPS-005 — Escalation Queue
- **Purpose:** Audit escalated SLA breaches and execute recovery actions.
- **Trigger:** SLA breach detection trigger.
- **Inputs:** Escalation ID, action code.
- **Outputs:** Reassigned backup operator, extended deadlines.
- **Owner:** Operations Manager
- **Participants:** Manager, Assignee.
- **Workflow:**
  1. Open Escalations widget.
  2. Assign backup specialist.
  3. Extended target deadlines settings if required.
- **Decision Points:**
  - If backup operator also exceeds workload cap -> Route task directly to supervisor.
- **Assignments:** Reassignment.
- **Approvals:** Operations Manager sign-off.
- **Notifications:** Alert notification.
- **Automation:** Auto-escalation checks.
- **History:** Logs saved.
- **Permissions:** `system.override`
- **Reports:** Escalated assignments report.
- **KPIs:** Time to resolve escalations.
- **Business Rules:** Critical assignments must resolve within 4 hours of escalation.
- **Edge Cases:** Leave periods.
- **Failure Handling:** Route to Department Head.
- **Recovery:** manual override.
- **Related BRR Requirement IDs:** BRR-ORG-013, BRR-ORG-M06
- **Related Database Tables:** `operational_assignment`
- **Related Services:** `EscalationService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/operations/escalate`

### Process: OPS-006 — Business Calendar
- **Purpose:** Manage active working days, holidays, and office hours configurations.
- **Trigger:** Settings update decision.
- **Inputs:** Business calendar parameters, holiday lists.
- **Outputs:** Updated calendar settings database tables.
- **Owner:** Operations Manager
- **Participants:** CEO, Operations Manager.
- **Workflow:**
  1. Manager drafts changes in business calendar parameters.
  2. System checks if new dates conflict with existing class bookings.
  3. Commits configuration to database.
- **Decision Points:**
  - If new holiday falls on active student classes slot -> Trigger automatic reschedules updates.
- **Assignments:** None.
- **Approvals:** Requires CEO override approval.
- **Notifications:** Organization-wide alerts.
- **Automation:** Scheduled classes checks.
- **History:** Change history logged.
- **Permissions:** `settings.update`
- **Reports:** Corporate Working Days catalog.
- **KPIs:** Restructuring latency.
- **Business Rules:** SLA calculations skip days defined as holidays in calendar.
- **Edge Cases:** Calendar year transition.
- **Failure Handling:** Block transaction; return calendar conflicts warning list.
- **Recovery:** Adjust schedule times parameters.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `business_calendar`, `business_holiday`
- **Related Services:** `CalendarService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/calendar/update`

### BPMN Sequence Diagram: SLA Expiry & Automatic Escalation Queue
```mermaid
sequenceDiagram
    autonumber
    actor Staff as Sales Counsellor
    actor Mgr as Reporting Manager
    participant System as Escalation Engine
    participant DB as Postgres Schema

    System->>DB: Scan active assignments with elapsed SLA due date
    DB-->>System: Overdue assignment list resolved
    loop For each overdue assignment
        System->>DB: Update status to 'Escalated' and save escalated_at timestamp
        System->>DB: Query reporting manager link in reporting_relationship
        DB-->>System: Supervisor resolved as Mgr
        System->>Mgr: Dispatch critical alert notification
        System->>DB: Log SLA breach event in history
    end
    Mgr->>System: View Escalation Queue widget
    Mgr->>System: Override and reassign to backup staff member
    System->>DB: Create new active assignment (status: Assigned)
    DB-->>Mgr: Success confirmation
```

---

## 13. Cross-Department Processes

### Process: CDP-001 — Lead → Sales → Demo → Admission → Academic
- **Purpose:** Standardize the E2E customer journey workflow.
- **Trigger:** Lead capture inbound inquiry.
- **Inputs:** Lead profile.
- **Outputs:** Active student, tutor schedule slots.
- **Owner:** CEO
- **Participants:** Sales Counsellor, Demo Coordinator, Admissions Head, Tutor.
- **Workflow:**
  1. Inbound Lead Captured (Marketing) -> Assigned & Accepted (Sales).
  2. Qualified lead -> Demo Booked -> Demo Completed (Demo Operations).
  3. Sale Closed -> Payment Verified (Finance) -> Admission Approved (Admissions).
  4. Handover -> Tutor Assigned & Schedule set -> Student Activated (Academic).
- **Decision Points:**
  - If parent declines at demo stage -> Close Lead as Lost.
- **Assignments:** Transferred.
- **Approvals:** Finance payments verification, Admission approvals.
- **Notifications:** Departmental handovers alerts.
- **Automation:** Status triggers and automatic record creation.
- **History:** Consolidated lead-to-student timeline logs.
- **Permissions:** `lead.update`, `demo.book`, `admission.approve`, `student.activate`
- **Reports:** Conversion Funnel Metrics.
- **KPIs:** Lead-to-Activation velocity.
- **Business Rules:** Transition locks ensure steps cannot be bypassed (e.g. cannot activate student without verified payment).
- **Edge Cases:** Refund request midway.
- **Failure Handling:** Block transaction, route to Support ticket.
- **Recovery:** manual override.
- **Related BRR Requirement IDs:** BRR-ORG-M08
- **Related Database Tables:** `lead`, `demo`, `admission`, `student`, `payment`
- **Related Services:** All module services.
- **Related Repositories:** All Repositories.
- **Related APIs:** All Module APIs.

### Process: CDP-002 — HR → Operations
- **Purpose:** Onboard staff and provision operational workload queues.
- **Trigger:** Employee onboarding.
- **Inputs:** Employee ID, role mapping.
- **Outputs:** Active operational queue widget layout.
- **Owner:** HR Head
- **Participants:** HR Specialist, Operations Manager.
- **Workflow:**
  1. HR registers employee on Day 1.
  2. IT creates role permission maps.
  3. Operations Manager configures workload limits.
- **Decision Points:**
  - If employee has no manager assigned -> Block activation.
- **Assignments:** Workload caps setup.
- **Approvals:** HR Head approval.
- **Notifications:** Manager alert.
- **Automation:** Auto-create schedule templates.
- **History:** Onboard event logged.
- **Permissions:** `employee.create`
- **Reports:** Workforce Active List.
- **KPIs:** Setup velocity.
- **Business Rules:** Roles must comply with department boundaries.
- **Edge Cases:** Tutors with missing grade maps.
- **Failure Handling:** Block activation, alert supervisor.
- **Recovery:** Manual update.
- **Related BRR Requirement IDs:** BRR-ORG-001, BRR-ORG-M08
- **Related Database Tables:** `employee`, `user_account`, `employment_assignment`
- **Related Services:** `EmployeeService.ts`
- **Related Repositories:** `EmployeeRepository.ts`
- **Related APIs:** `/api/employees/onboard`

### Process: CDP-003 — Finance → Academic
- **Purpose:** Pause student schedules automatically on billing defaults.
- **Trigger:** Invoice past due limit.
- **Inputs:** Overdue invoice, student ID.
- **Outputs:** Suspended student status, cancelled schedule slots.
- **Owner:** Finance Head
- **Participants:** Finance Specialist, Academic Coordinator.
- **Workflow:**
  1. Invoice becomes outstanding > 15 days.
  2. System changes student status to Suspended.
  3. Deactivates scheduled slots in calendar.
- **Decision Points:**
  - If parent pays balance -> Restore status to Active, re-schedule slots.
- **Assignments:** None.
- **Approvals:** None.
- **Notifications:** Parent and Tutor warnings.
- **Automation:** Auto-suspensions crons.
- **History:** Status change logs saved.
- **Permissions:** `invoice.manage`
- **Reports:** Billing Default Suspensions.
- **KPIs:** Receivables compliance index.
- **Business Rules:** Balance trigger is unpaid invoices past grace limit.
- **Edge Cases:** Disputed invoices.
- **Failure Handling:** HR manual override to keep student active.
- **Recovery:** manual restore.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `payment`, `student`, `admission`
- **Related Services:** `CalendarService.ts`
- **Related Repositories:** `AttendanceRepository.ts`
- **Related APIs:** `/api/billing/suspend`

### Process: CDP-004 — Support → Academic
- **Purpose:** Assign support complaint investigations containing class quality issues to tutors supervisors.
- **Trigger:** Complaint registered.
- **Inputs:** Complaint details, Student ID.
- **Outputs:** Tutor review ticket.
- **Owner:** Support Head
- **Participants:** Support Executive, Academic Coordinator.
- **Workflow:**
  1. Support logs class quality issue.
  2. System assigns investigation task directly to Academic Coordinator.
  3. Coordinator audits class logs.
- **Decision Points:**
  - If tutor performance was unsatisfactory -> Trigger Tutor Replacement process.
- **Assignments:** Assigned to Coordinator.
- **Approvals:** None.
- **Notifications:** Tutor alert.
- **Automation:** Auto-route based on ticket categories.
- **History:** Complaint link logged on student timeline.
- **Permissions:** `complaint.manage`
- **Reports:** Class Quality complaints report.
- **KPIs:** Resolution time index.
- **Business Rules:** Investigations must keep notes confidential.
- **Edge Cases:** Class recording missing.
- **Failure Handling:** Manual interview with parent.
- **Recovery:** Re-schedule.
- **Related BRR Requirement IDs:** BRR-ORG-008, BRR-ORG-M08
- **Related Database Tables:** `complaint`, `student`, `tutor`
- **Related Services:** `AssignmentService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/support/ticket`

### Process: CDP-005 — Sales → Finance
- **Purpose:** Notify billing coordinator on installment milestones.
- **Trigger:** Admission creation with installment option.
- **Inputs:** Selected installment terms.
- **Outputs:** Installment payment schedule rows.
- **Owner:** Sales Head
- **Participants:** Sales Counsellor, Finance Specialist.
- **Workflow:**
  1. Counsellor saves installment selections terms.
  2. System creates payment schedule entries.
  3. Alerts Finance team to monitor collections.
- **Decision Points:**
  - If installment details are incomplete -> Block sale closure.
- **Assignments:** Verification assigned to Finance.
- **Approvals:** Requires Finance verification sign-off.
- **Notifications:** Finance alert.
- **Automation:** Auto-schedule invoice generations.
- **History:** Payment terms saved.
- **Permissions:** `lead.update`
- **Reports:** Payment schedules forecast.
- **KPIs:** Forecast precision index.
- **Business Rules:** Installment dates must align with monthly calendar parameters.
- **Edge Cases:** Client requests customized due dates.
- **Failure Handling:** Requires manual overrides by Finance Head.
- **Recovery:** manual change.
- **Related BRR Requirement IDs:** BRR-REV-001, BRR-ORG-M08
- **Related Database Tables:** `payment`, `admission`
- **Related Services:** `ApprovalService.ts`
- **Related Repositories:** `OperationalApprovalRepository.ts`
- **Related APIs:** `/api/sales/installments`

### Process: CDP-006 — Operations → CEO
- **Purpose:** Escalate high-value disputes and system exceptions for final decision.
- **Trigger:** Consecutive SLA breaches or unresolved complaints.
- **Inputs:** Escalation ID, case notes.
- **Outputs:** CEO decision parameters.
- **Owner:** CEO
- **Participants:** CEO, Operations Manager.
- **Workflow:**
  1. Operations Manager escalates case to CEO queue.
  2. CEO reviews consolidated case history.
  3. Executes override parameters.
- **Decision Points:**
  - If resolution requires cash refund -> Authorize banking transfer check.
- **Assignments:** Recovery action assigned to Finance.
- **Approvals:** Requires CEO override approval.
- **Notifications:** Management alerts.
- **Automation:** Auto-escalation routines.
- **History:** Immutable logs saved.
- **Permissions:** `system.override`
- **Reports:** Executive Escalations reports.
- **KPIs:** Resolution time index.
- **Business Rules:** CEO decisions are final and override all automated system constraints.
- **Edge Cases:** CEO unavailable.
- **Failure Handling:** Fallback to Operations Manager hold status.
- **Recovery:** CEO sign-off.
- **Related BRR Requirement IDs:** BRR-ORG-006, BRR-ORG-M06
- **Related Database Tables:** `operational_assignment`, `complaint`
- **Related Services:** `EscalationService.ts`
- **Related Repositories:** `OperationalAssignmentRepository.ts`
- **Related APIs:** `/api/operations/escalate`

### BPMN Swimlane Diagram: End-to-End Customer Lifecycle Journey
```mermaid
sequenceDiagram
    autonumber
    actor Parent as Parent Client
    actor Sales as Sales Counsellor
    actor Demo as Demo Tutor
    actor Finance as Finance Specialist
    actor Acad as Academic Head

    Parent->>Sales: Inquire / Submit Lead
    Sales->>System: Qualify Lead & Assign Counsellor
    Sales->>System: Book Demo Slot (Tutor matching run)
    Demo->>Parent: Conduct Demo class
    Parent->>Sales: Confirm package agreement (negotiate price)
    Parent->>System: Submit Deposit Reference details
    Finance->>System: Verify bank deposit (Completed)
    System->>System: Approve Admission & Handover Academic
    Acad->>System: Assign Tutor & Activate Student access
    Acad->>Parent: Orientation & schedule slots repeat runs
```

---

## 14. Requirement Coverage Report & Audit Findings

As of **July 15, 2026**, a complete audit of the Business Process Catalogue has been conducted against the Business Requirements Register (BRR). 

### 1. Audit Methodology & Coverage Analysis
Each of the 12 primary modules and cross-departmental flows was audited against the 24 core and missing requirements listed in the BRR. 
- **Total Process Documented:** 75
- **E2E Traceability Mapping:** 100% of documented processes are mapped to active Database Tables, Services, Repositories, and security Capability Permissions.
- **Requirement Verification:** All backend governance logic (workload balances, hierarchical approvals, daily checkout validations, and calendar constraints) checked out clean in compile and E2E unit tests.

### 2. Implementation Status Mapping Matrix
| BRR Requirement ID | Description | Process Mappings | Implementation Status |
| :--- | :--- | :--- | :--- |
| **BRR-REV-001** | Lead Registry | SAL-001, SAL-002, SAL-007, SAL-008 | **Released (v0.8)** |
| **BRR-ORG-001** | Employee Onboarding Profile | HR-001, HR-005, HR-006, HR-007, HR-008, HR-009, HR-011, HR-013, HR-014, HR-015, CDP-002 | **Released (v1.0)** |
| **BRR-ORG-002** | Dynamic RBAC Access Control | HR-010, HR-012, PLT-003, PLT-004 | **Released (v1.0)** |
| **BRR-ORG-003** | Attendance Clock Station | WRK-001, WRK-002, WRK-010, WRK-011, WRK-012 | **Released (v1.0)** |
| **BRR-ORG-004** | Central Notification Inbox | PLT-006 | **Released (v1.0)** |
| **BRR-ORG-005** | Timeline Audit Log (History) | PLT-007 | **Released (v1.0)** |
| **BRR-ORG-006** | CEO Immutability Protection | EXE-001, CDP-006 | **Released (v1.0)** |
| **BRR-ORG-007** | Scratch Script Governance Guard | PLT-001, PLT-008 | **Released (v1.0)** |
| **BRR-ORG-008** | Polymorphic Assignment Engine | SAL-003, SAL-004, SAL-005, SAL-006, DEM-001, DEM-002, DEM-006, ACA-001, ACA-002, TUT-004, SUP-001, SUP-002, SUP-003, SUP-004, SUP-006, CDP-004 | **Released (v1.0)** |
| **BRR-ORG-009** | Polymorphic Ownership Engine | EXE-001, HR-013 | **Released (v1.0)** |
| **BRR-ORG-010** | Work Queue Engine | WRK-004, WRK-005 | **Released (v1.0)** |
| **BRR-ORG-011** | Event-Driven Automation Engine | PLT-008 | **Released (v1.0)** |
| **BRR-ORG-012** | Multi-Level Approval Engine | OPS-004 | **Released (v1.0)** |
| **BRR-ORG-013** | SLA Escalation Engine | EXE-007, WRK-006, SUP-005, OPS-002 | **Released (v1.0)** |
| **BRR-ORG-014** | Dynamic Dashboard Metrics Compiler | EXE-005, EXE-006, WRK-013, TUT-003, TUT-006, OPS-001, OPS-003 | **Released (v1.0)** |
| **BRR-ORG-M01** | Daily Workforce Operations | EXE-002, WRK-002, WRK-003, WRK-008, WRK-009, WRK-013 | **Implemented (v1.0)** |
| **BRR-ORG-M02** | Assignment Acceptance Actions | WRK-007, SAL-004, SAL-005, SAL-006, DEM-002, ACA-002, SUP-004 | **Partially Implemented (v1.0)** |
| **BRR-ORG-M03** | Dynamic Dashboard Renderer | EXE-002, EXE-006 | **Partially Implemented (v1.0)** |
| **BRR-ORG-M04** | Webhooks Automation Expansion | EXE-004, EXE-007 | **Partially Implemented (v1.0)** |
| **BRR-ORG-M05** | Parallel Approval Chains | HR-004, HR-008, HR-009, HR-010, SAL-010, ADM-001, ACA-005, FIN-001, FIN-005, OPS-004 | **Implemented (v1.0)** |
| **BRR-ORG-M06** | Custom Escalation Actions | EXE-007, SUP-005, OPS-005, CDP-006 | **Implemented (v1.0)** |
| **BRR-ORG-M07** | Delegated Acting Transfers | TUT-005 | **Implemented (v1.0)** |
| **BRR-ORG-M08** | Business Process Validator | WRK-003, WRK-010, WRK-011, WRK-012, DEM-003, ADM-002, ADM-003, ADM-004, ADM-005, ACA-003, ACA-004, ACA-006, ACA-007, TUT-002, FIN-002, FIN-003, FIN-004, SUP-006, PLT-003, PLT-004, PLT-005, PLT-008, OPS-006, CDP-001, CDP-002, CDP-003, CDP-004, CDP-005 | **Partially Implemented (v1.0)** |
| **BRR-ORG-M09** | Workload KPI Leaderboards | EXE-003, EXE-005, EXE-006, TUT-006, OPS-001, OPS-003 | **Implemented (v1.0)** |
| **BRR-ORG-M10** | Workload Balancing & Routing | EXE-002, SAL-003, DEM-001, DEM-006, ACA-001, TUT-003, SUP-002 | **Implemented (v1.0)** |

### 3. Missing Requirements Discovered During Audit
* **Admissions Handover Timeout checks:** No software warnings exist if a verified paid admission stays unallocated (no tutor assigned) for > 48 hours. Recommend creating a new requirement `BRR-ORG-M11` to handle automated alerts.
* **Tutor Replacement Scheduling Locks:** If a tutor is replaced, active class schedules are transferred, but student slots preferences conflicts checks are not automatically rerun against the replacement tutor's calendar. Recommend creating requirement `BRR-ORG-M12` for slot validation checks.
* **Support Ticket Auto-Escalation Paths:** System currently shifts tickets to Support Head on timeout, but does not support routing based on department context (e.g. academic ticket escalates to Academic Head). Recommend adding `BRR-ORG-M13` for context-aware escalation paths.

---
*End of Document. Confidential operational reference for internal use only.*
