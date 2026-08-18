Screen Specification 06

Lead Work Queue

1. Screen Information

2. Purpose

The Lead Work Queue serves as the primary operational table for Sales.

Unlike the Dashboard, which provides summaries, this screen displays individual Leads requiring action.

Sales Executives use this screen to identify priorities, update lead progress, and access the Sales CRM Workspace.

3. Users

4. Permissions

Sales Executive

Can

View assigned Leads

Search assigned Leads

Filter assigned Leads

Open Sales CRM Workspace

Update Lead Status

Schedule Demo

Cannot

View another Sales Executive's Leads

Sales Head

Can view every Lead.

Operations

Read Only.

CEO

Read Only.

5. Navigation

Accessible from

Lead Dashboard

Sales Dashboard

Global Search

6. Screen Layout

---------------------------------------------------------

Quick Filters

---------------------------------------------------------

Lead Work Queue

---------------------------------------------------------

Pagination

---------------------------------------------------------

7. Components

A. Quick KPI Strip

Displays

Total Leads

New Today

Follow-up Today

Demo Today

Interested

Payment Pending

Academic Handover Pending

B. Quick Filters

Lead Status

Demo Status

Grade

Subject

Country

Priority

Assigned Sales (Sales Head only)

C. Lead Work Queue Table

Displays all operational Leads.

8. Search

Search by

Parent Name

Student Name

Parent Phone

Parent ID

Student ID

Lead ID

Search updates instantly.

9. Filters

Lead Status

Qualified

Non-Qualified

Demo Booked

Demo Rescheduled

Demo Attended

Interested

Nurture

Enrolled

Lost

Junk

Demo Status

Scheduled

Completed

Not Conducted

Priority

High

Medium

Low

Country

Grade

Subject

Assigned Sales

(Sales Head only)

Date Range

10. Lead Work Queue Table

11. Buttons

Primary

Open CRM

Schedule Demo

Record Follow-up

Secondary

Call Parent

WhatsApp Parent

Refresh

Export (Sales Head, Operations, CEO)

12. Forms

No primary forms.

Quick Action Pop-ups

Record Follow-up

Contact Method

Notes

Parent Response

Next Follow-up Date

Next Follow-up Time

Schedule Demo

Student

Subject

Preferred Date

Preferred Time

Parent Notes

13. Validation Rules

Sales Executive may only access assigned Leads.

Demo can only be scheduled for Qualified Leads.

Follow-up date cannot be before today.

Lead Status transitions must follow documented Business Rules.

14. Actions

Users can

Open Sales CRM Workspace

Open Parent Profile

Open Student Profile

Record Follow-up

Schedule Demo

Change Lead Status

Refresh Queue

15. Business Rules

Every Lead belongs to one Sales Executive.

Queue displays only authorized records.

High-priority Leads appear first by default.

Overdue Follow-ups are highlighted.

Leads without first contact within the 5-minute SLA are flagged.

16. Automations

Automatically

Sort by Priority.

Highlight overdue Follow-ups.

Update Lead Status after workflow changes.

Move completed Follow-ups out of today's queue.

Refresh queue after updates.

Flag Leads requiring immediate action.

17. Notifications

Display indicators for

New Lead Assigned

Overdue Follow-up

Demo Starting Within 1 Hour

Payment Pending

Academic Handover Pending

18. Empty States

No Leads

"No leads available."

No matching filters

"No records match the selected filters."

19. Error States

Unable to load Lead Queue.

Unable to update Lead.

Unable to schedule Demo.

20. Success States

Follow-up recorded.

Demo scheduled.

Lead status updated.

21. Related Screens

Lead Dashboard

Sales CRM Workspace

Lead Profile

Parent Profile

Student Profile

Demo Scheduling

Global Search

22. Performance Requirements

Load queue in under 2 seconds.

Support at least 2,000 operational Leads.

Instant filtering without page reloads.

Server-side pagination for large datasets.

23. Security Rules

Sales Executives can only access assigned Leads.

Sales Heads can access all Leads.

Operations and CEO have read-only access.

Every update is recorded in the Activity Log.

24. Default Sorting

When the screen opens, records should automatically be ordered as:

🚨 New Leads awaiting first contact (highest priority)

⏰ Overdue Follow-ups

📅 Today's Follow-ups

🎥 Demos within the next hour

💰 Payment Pending

📤 Academic Handover Pending

📋 All remaining Leads (sorted by Next Follow-up Date)