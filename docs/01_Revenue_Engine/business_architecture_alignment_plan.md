# Sales Module Business Architecture Alignment Plan

This plan details the implementation steps to align the current Sales Module with the approved El Score OS Revenue Engine business architecture.

## User Review Required

> [!IMPORTANT]
> - **Lead Assignment Policy**: Direct lead claiming will be completely removed. All leads will automatically route to the active `Sales Counsellor` with the lowest active workload (load-balancing algorithm) upon lead creation. If no active counsellors exist, the system falls back to the Sales Head or the active performer.
> - **Marketing vs Sales Controls**: Marketing users will have write access only to Lead Capture (create lead) and marketing metadata (source, campaign, priority, remarks). All other sales stages, communication logs, student profiles, follow-ups, and demos will be restricted to Sales and Executive roles.
> - **Hardcoded Notifications**: Scheduled demo cancellations send alerts to Sales Heads. We will resolve the hardcoded role ID by querying the role table dynamically for the `'Sales Head'` name to prevent cross-database seed bugs.

## Open Questions
- *None identified at this stage. The architecture definitions provided are clear and complete.*

---

## Proposed Changes

### Component 1: Services & Core Business Logic

#### [MODIFY] [SalesService.ts](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/src/services/SalesService.ts)
- Remove `claimLead` and `getUnassignedLeads` methods.
- Update `getSalesWorkspaceData` to support a clean, unified leads dataset with no claimant references.

#### [MODIFY] [LeadService.ts](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/src/services/LeadService.ts)
- Implement `assignLeadToLeastBusyCounsellor(leadId, performerId)`:
  - Query all active employees with the role of `Sales Counsellor`.
  - Check workloads for each via `AssignmentService.getLiveWorkload()`.
  - Determine the least busy counsellor and trigger `AssignmentService.assign` for `'lead'`.
  - Update `assigned_sales_id` on the `lead` row to keep it in sync.
- Trigger this assignment workflow at the end of the `createLead` transaction.
- Standardize remarks parsing and serialization to prevent the data loss bug where follow-ups were discarded.

---

### Component 2: Server Actions & Permissions

#### [MODIFY] [actions.ts (sales)](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/src/app/dashboard/revenue/sales/actions.ts)
- Implement `reassignLeadAction(leadId, newAssignedTo, reason)`:
  - Performs permission/session check.
  - Resolves active assignment or reassigns via `AssignmentService.reassign(currentAsgId, newAssignedTo, performerId, reason)`.
  - Updates `assigned_sales_id` on the lead record.
- Refactor `verifySalesWriteAccess` to allow Marketing to execute custom field updates (`updateLeadCustomFieldsAction`) while maintaining Sales-only restrictions on qualification, communication, follow-up, demo, and handover actions.
- Resolve the hardcoded Sales Head role ID by querying the database for `'Sales Head'` dynamically.

---

### Component 3: UI Console & Reports

#### [MODIFY] [SalesClient.tsx](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/src/app/dashboard/revenue/sales/SalesClient.tsx)
- **Lead Workspace Updates**:
  - Add header metadata banner for **Priority**, **Last Communication**, **Next Action**, and **Communication Summary** (total count of logs).
  - Add an inline dropdown selector to edit the Opportunity **Priority** directly.
  - Add a **Reassign Lead** dropdown selector visible to CEOs and Sales Heads, populated with active employees, to trigger `reassignLeadAction`.
- **Sales Dashboard Updates**:
  - Add secondary filter toggles to the main Dashboard tab (in addition to the Priority Queue) allowing the user to view lists for:
    - *Today's Follow-ups*
    - *Overdue Follow-ups*
    - *Today's Demos*
    - *Active Opportunities*
    - *My Assigned Leads*
- **Reports Updates**:
  - Expand `getReportData` to build out four new live reports:
    - *Revenue Report* (payments collections summary)
    - *Admission Report* (admissions status & total purchased hours)
    - *Assignment Report* (active operational tasks status and SLA)
    - *Conversion Report* (conversions rate grouped by acquisition source)

---

### Component 4: Automation Triggers Integration

#### [MODIFY] [AssignmentService.ts](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/src/services/AssignmentService.ts)
- Connect `AutomationService.triggerEvent('Lead Assigned', ...)` within `assign()` and `reassign()` workflows.

#### [MODIFY] [actions.ts (sales)](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/src/app/dashboard/revenue/sales/actions.ts)
- Connect `AutomationService` event triggers:
  - *Follow-up Scheduled* inside `saveFollowupAction`.
  - *Demo Scheduled* inside `saveDemoAction`.
  - *Academic Handover* inside `updateLeadPipelineStageAction` when status reaches `Academic Handover`.

---

## Verification Plan

### Automated Tests
We will verify that:
1. `npm run dev` builds successfully without compile errors.
2. We can run custom test scripts in the scratch directory to verify the assignment distribution.

### Manual Verification
1. Login as a Marketing user and verify that lead custom fields can be edited, but student profile edits and follow-up/demo scheduling are blocked.
2. Login as CEO/Sales Head and verify that the "Reassign Lead" dropdown appears, and selecting a counsellor successfully transfers the lead, updates the timeline history, and posts assignments logs.
3. Access the reports tab and verify that the Revenue, Admission, Assignment, and Conversion reports compute and render correctly.
