Screen Specification 07

Sales Workspace

1. Screen Information

2. Purpose

The Sales Workspace is the primary execution screen for the Sales Executive.

Unlike the Lead Profile, which stores master information, this screen is designed for day-to-day sales activities.

All communication, follow-ups, demo scheduling, objections, admission processing, payment follow-up, and academic handover are managed from this screen.

3. Users

4. Permissions

Sales Executive

Can

View assigned Lead

Contact Parent

Record Follow-ups

Schedule Demo

Update Lead Status

Start Admission

Submit Academic Handover

Cannot

Access another Sales Executive's Workspace

Edit after Academic Handover is completed

Sales Head

Can perform all Sales actions.

Operations / CEO

Read-only.

5. Navigation

Accessible from

Lead Work Queue

Lead Dashboard

Global Search

Lead Profile

6. Screen Layout

---------------------------------------------------------

Header (Lead Summary)

---------------------------------------------------------

Parent & Student Panel        |     Action Panel

---------------------------------------------------------

Today's Tasks                 |     Demo Section

---------------------------------------------------------

Admission Section             |     Academic Handover

---------------------------------------------------------

Follow-up Timeline

---------------------------------------------------------

7. Components

A. Lead Summary

Displays

Lead ID

Parent Name

Lead Status

Assigned Sales Executive

Marketing Source

Priority

B. Parent & Student Panel

Parent

Parent Name

Phone

WhatsApp

Country

Quick Actions

Call

WhatsApp

Copy Number

Student List

Displays all students under the Parent.

Each Student Card

Student Name

Grade

Subjects

Syllabus

Preferred Class Time

Communication Language

Buttons

View Student

Schedule Demo

C. Today's Tasks

Displays

Today's Follow-ups

Overdue Follow-ups

Demo Today

Payment Follow-up

Academic Handover Pending

D. Follow-up Timeline

Chronological communication history.

Displays

Date

Contact Method

Parent Response

Notes

Next Follow-up

Recorded By

E. Demo Section

Displays

Demo Status

Demo Date

Demo Time

Assigned Tutor

Meeting Link

Roadmap Status

Recommendation

Buttons

Schedule Demo

Reschedule Demo

Open Demo Profile

F. Admission Section

Displays

Admission Status

Payment Status

Purchased Hours

Hourly Rate

Currency

CEO Approved Offer

Discount

Final Amount

Buttons

Create Admission

Open Admission

G. Academic Handover

Displays

Handover Status

Shared Date

Received Date

Button

Transfer to Academic

8. Search

Search students within this Lead.

Search follow-up history.

9. Filters

Student

Demo Status

Lead Status

Date Range

10. Tables

Student Table

| Student | Grade | Subjects | Demo Status | Admission Status |

Follow-up Timeline

| Date | Contact | Response | Next Follow-up | User |

Demo Table

| Student | Subject | Date | Time | Tutor | Status |

11. Buttons

Primary

Call Parent

WhatsApp Parent

Record Follow-up

Schedule Demo

Reschedule Demo

Mark Interested

Mark Not Interested

Move to Nurture

Mark Lost

Create Admission

Transfer to Academic

Secondary

Open Student

Open Demo

Open Admission

Refresh

12. Forms

Follow-up Form

Fields

Contact Method

Contact Date & Time

Parent Response

Parent Concerns

Notes

Next Follow-up Date

Next Follow-up Time

Demo Scheduling Form

Fields

Student

Subject

Preferred Date

Preferred Time

Parent Availability

Remarks

Admission Form (Summary)

Fields

Student

Purchased Hours

Hourly Rate

Currency

Discount

CEO Approval Reference

Initial Payment

Payment Plan

Academic Handover Form

Fields

Student

Grade

Subjects

Preferred Class Time

Strengths

Weaknesses

Tutor

Roadmap Reference

Remarks

13. Validation Rules

Lead must be Qualified before scheduling a Demo.

Demo must be Completed before marking Interested.

Admission can only be created for Interested students.

Academic Handover requires an Admission.

Sales cannot edit after Academic Handover is marked Received.

One student may have multiple demos but only one active admission.

14. Actions

Users can

Contact Parent

Record Follow-up

Schedule/Reschedule Demo

Update Lead Status

Create Admission

Record Initial Payment Information

Transfer Student to Academic

Open related records

15. Business Rules

This screen manages execution, not master data.

Parent and Student information displayed here is read-only; edits redirect to the respective Profile screens.

Multiple students under one parent are managed independently for demos and admissions.

Payment collection is followed up by Sales, but financial records are maintained by Finance.

Academic Handover completes the Sales ownership of the student.

16. Automations

Automatically

Update Last Contact Date.

Calculate Next Follow-up reminders.

Refresh Today's Tasks.

Update Lead Status after completed actions.

Trigger Academic Handover when submitted.

Record all activities in the Activity Log.

Flag leads breaching the 5-minute first-response SLA.

17. Notifications

Show alerts for

New Lead Assigned

Follow-up Due

Follow-up Overdue

Demo in 1 Hour

Demo Rescheduled

Demo Completed

Initial Payment Pending

Academic Handover Pending

18. Empty States

No students linked.

No follow-up history.

No demo scheduled.

No admission created.

Each empty state provides the relevant next action.

19. Error States

Failed to save follow-up.

Failed to schedule demo.

Failed to create admission.

Failed to submit academic handover.

20. Success States

Follow-up recorded.

Demo scheduled.

Admission created.

Academic handover submitted.

21. Related Screens

Lead Work Queue

Lead Profile

Parent Profile

Student Profile

Demo Profile

Admission Profile

Academic Transfer

Global Search

22. Performance Requirements

Load the workspace in under 2 seconds.

Support multiple students under one parent without slowing down.

Refresh task panels automatically after updates.

Autosave draft notes every 30 seconds while typing.

23. Security Rules

Sales Executives can access only assigned workspaces.

Sales Heads can access all workspaces.

Operations and CEO have read-only access.

Every operational action (call log, follow-up, status change, demo booking, admission creation, handover) is recorded in the Activity Log.