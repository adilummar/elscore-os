Screen Specification 02

Lead Dashboard

1. Screen Information

2. Purpose

The Lead Dashboard is the primary working screen for Sales. It gives an immediate overview of lead performance, pending work, and priorities without opening individual records.

It should answer:

How many leads do I have?

What needs immediate attention?

Which demos are scheduled today?

Which follow-ups are overdue?

Which admissions are waiting?

Which students are ready for Academic Handover?

3. Users

4. Permissions

Sales Executive

Can view:

Assigned Leads

Personal dashboard metrics

Personal follow-ups

Personal demos

Personal admissions

Cannot view another Sales Executive's dashboard.

Sales Head

Can view:

Team dashboard

Individual salesperson dashboard

Department dashboard

Operations Manager

Read-only access to all Sales data.

CEO

Full access.

5. Navigation

Accessible from:

Main Sidebar

Home Dashboard

Global Search

Default landing page after Sales login.

6. Screen Layout

----------------------------------------------------

Top Summary Cards

----------------------------------------------------

Today's Work

Upcoming Demos

Follow-up Queue

Recent Lead Activity

----------------------------------------------------

Lead Pipeline

----------------------------------------------------

7. Components

Component 1 – Summary Cards

Purpose:

Provide instant business metrics.

Cards:

Total Assigned Leads

New Leads Today

Follow-ups Due Today

Overdue Follow-ups

Today's Demos

Interested Leads

Payment Pending

Academic Handovers Pending

Component 2 – Today's Work

Purpose:

Show everything requiring action today.

Displays:

New Leads

Scheduled Follow-ups

Today's Demos

Payment Follow-ups

Academic Handovers

Component 3 – Upcoming Demos

Displays:

Student Name

Parent Name

Subject

Tutor

Demo Time

Demo Status

Component 4 – Recent Lead Activity

Displays latest updates such as:

Lead assigned

Demo booked

Demo completed

Status changed

Parent contacted

Component 5 – Lead Pipeline

Visual pipeline showing:

Qualified

↓

Demo Booked

↓

Demo Attended

↓

Interested

↓

Enrolled

↓

Lost

Each stage displays the lead count.

8. Dashboard Cards

Display:

Total Leads

New Today

Qualified

Demo Booked

Demo Attended

Interested

Nurture

Enrolled

Lost

Junk

9. Tables

Table 1 – Follow-up Queue

Columns:

Lead ID

Parent Name

Student Name

Phone

Last Contact

Next Follow-up

Priority

Lead Status

Table 2 – Today's Demos

Columns:

Demo Time

Student

Subject

Tutor

Demo Coordinator

Demo Status

Table 3 – Pending Admissions

Columns:

Student

Parent

Interested Date

Payment Status

Handover Status

10. Search

Search by:

Parent Name

Student Name

Parent Phone

Parent ID

Student ID

Lead ID

11. Filters

Global Filters:

Date Range

Lead Status

Sales Executive (Sales Head, Operations, CEO only)

Country

Grade

Subject

Marketing Source

Demo Status

Payment Status

Academic Handover Status

12. Buttons

Primary Buttons:

Open Lead

New Lead (Authorized users only)

Schedule Demo

Call Parent

Send WhatsApp

Add Follow-up

Mark Interested

Mark Lost

Refresh Dashboard

13. Forms

Quick Follow-up Form:

Fields:

Follow-up Date

Follow-up Time

Notes

Outcome

Quick Demo Booking Form:

Fields:

Student

Subject

Preferred Date

Preferred Time

Parent Notes

14. Validation Rules

Sales Executive may view only assigned Leads.

Follow-up date cannot be in the past.

Demo cannot be scheduled before the current date/time.

Lead must be Qualified before Demo Booking.

Interested status requires Demo completion.

Academic Handover requires Admission Processing.

15. Actions

Users can:

Open Lead Profile

Schedule Demo

Record Follow-up

Update Lead Status

Contact Parent

View Student Profile

View Parent Profile

Refresh Dashboard

No direct editing of Student or Admission data from this screen.

16. Business Rules

Every Lead belongs to exactly one Sales Executive.

Dashboard data updates in real time.

Overdue Follow-ups remain highlighted until completed.

Today's Demos are sorted by scheduled time.

Payment Pending count reflects only admissions still owned by Sales.

Academic Handover Pending shows only students not yet transferred.

17. Automations

Automatically:

Refresh dashboard metrics.

Highlight overdue follow-ups.

Move today's demos to the top.

Show new lead notifications.

Flag leads with no contact within the 5-minute SLA.

Remove completed tasks from Today's Work.

Update pipeline counts when Lead Status changes.

18. Notifications

Display alerts for:

New Lead Assigned

Demo Starting Soon

Overdue Follow-up

Payment Pending

Academic Handover Pending

19. Empty State

If no records exist:

Display:

"No Leads Assigned."

If no work exists for today:

Display:

"No scheduled work for today."

20. Error State

Display:

"Unable to load dashboard. Please refresh or try again."

21. Success State

Display confirmation for:

Follow-up recorded

Demo scheduled

Status updated

Dashboard refreshes automatically.

22. Related Screens

Lead List

Lead Profile

Parent Profile

Student Profile (Pre-Admission)

Sales CRM Workspace

Demo Scheduling

Admission Processing

Global Search

23. Performance Requirements

Dashboard loads in under 2 seconds under normal load.

Summary cards refresh automatically after relevant updates.

Tables support pagination for large datasets.

Filters apply without requiring a full page reload.

24. Security Rules

Sales Executives cannot view another Sales Executive's dashboard or leads.

Sales Heads can view all Sales dashboards.

Operations have read-only access.

CEO has unrestricted access.

Every dashboard access is logged in the Activity Log.