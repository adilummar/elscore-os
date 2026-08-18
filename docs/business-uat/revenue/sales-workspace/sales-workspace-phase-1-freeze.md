# Sales Workspace Phase 1 Freeze

## Module

Revenue Engine — Sales Workspace

## Version

v1.0

## Status

BUSINESS ACCEPTED

## Freeze Date

2026-07-22

---

## Business Scope

The Sales Workspace is the operational workspace used by the Revenue Team to move leads through the sales pipeline until admission.

It is **NOT**:
- A Lead Registry
- A CRM database
- An analytics dashboard
- A reporting module

It exists only to execute the approved sales workflow.

---

## Accepted Business Rules

✓ **Sales Workspace Scope**: Role-driven operational console for daily sales execution.

✓ **CEO Responsibilities**: Full organization visibility; view all leads, assign/reassign leads, assign leads to self, override lead ownership, view all sales queues.

✓ **Sales Head Responsibilities**: Manage Sales Team leads and workload; assign/reassign leads; register referral leads; manage Round Robin. Restricted from accessing HR, Academic, or Organization configuration.

✓ **Sales Counsellor Responsibilities**: View ONLY assigned leads; update lead, call parent, schedule follow-ups, book demos, log demo outcomes, create admissions. Cannot assign leads, view unassigned/team queues, register referral leads, or configure Round Robin.

✓ **Register Referral Lead**: Direct referral registration flow (`+ Register Referral Lead`) for CEO & Sales Head; registers parent, student, and lead, assigns a Sales Counsellor, and enters the lead into the pipeline.

✓ **Lead Assignment & Reassignment**: Operational assignment recorded via `operational_assignment` audit logs.

✓ **Assignment Filtering**: Reassignment and referral assignment dropdowns for Sales Head display ONLY active Sales Counsellors (`status === 'Active'`). CEO, Sales Head, Academic, HR, Finance, or inactive staff are never displayed in Sales Head assignment lists.

✓ **Active Lead Standard**: Every active lead must always contain Owner, Pipeline Stage, Last Contact, Next Follow-up, Lead Source, and Priority.

✓ **Sales Pipeline**: Approved stages — New, Contacted, Qualified, Demo Booked, Demo Completed, Interested, Negotiation, Payment Pending, Admission, Lost, Nurture.

✓ **Role-based Visibility**: Data visibility matches role scope (CEO: Organization; Sales Head: Sales Team; Sales Counsellor: Personal assigned workload).

✓ **Timeline Events & Audit Logging**: Interactions (calls, notes, demos, assignments, status changes) emit timeline events and record audit logs.

✓ **Automated Revalidation**: Operations automatically update Dashboard, Sales Workspace, counters, and pipeline metrics.

✓ **Business Permissions**: Access controlled via business permissions (`revenue.view`, `lead.view`, `lead.create`, `lead.update`) rather than technical flags.

---

## Accepted Business Checklist

✓ Register Referral Lead

✓ Assign Lead

✓ Reassign Lead

✓ Update Pipeline Stage

✓ Log Call

✓ Schedule Follow-up

✓ Schedule Demo

✓ Reschedule Demo

✓ Mark Demo Attended

✓ Mark Demo No Show

✓ Add Notes

✓ Convert to Admission

✓ Dashboard Updates

✓ Counter Updates

✓ Timeline Updates

✓ Audit Log

---

## Active Lead Standard

Every active lead must always contain:
- Owner
- Pipeline Stage
- Last Contact
- Next Follow-up
- Lead Source
- Priority

*This standard is frozen for Revenue Engine v1.*

---

## Deferred Items

These items are intentionally excluded from the Sales Workspace phase and belong to later phases:
- Revenue Reports redesign
- Revenue Settings redesign
- Workspace navigation redesign
- Advanced analytics & forecasting
- Performance dashboards
- Future AI features

---

## Change Policy

After this freeze:

**Allowed**
- Bug fixes
- Security fixes
- Performance fixes
- Approved business rule corrections

**Not Allowed**
- New widgets
- New buttons
- New workflows
- Navigation redesign
- Feature additions
- Database redesign

---

## Business Status

APPROVED

Frozen for Revenue Engine v1.
