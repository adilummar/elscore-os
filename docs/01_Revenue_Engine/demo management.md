Screen Specification 08

Demo Management

1. Screen Information

2. Purpose

The Demo Management screen is the operational workspace for the Demo Department.

It receives demo requests from Sales, assigns tutors, schedules meetings, monitors demo completion, and ensures roadmap submission before returning the student to Sales.

3. Users

4. Permissions

Demo Coordinator

Can

View all demo requests

Assign tutors

Change demo schedules

Generate meeting links

Mark attendance

Record demo completion

Submit roadmap

Submit recommendation

Sales Executive

Can

View assigned demo requests

View demo status

View meeting details

View roadmap after completion

Cannot edit demo records.

Sales Head

Can view every demo.

CEO / Operations

Read-only.

5. Navigation

Accessible from

Demo Dashboard

Sales Workspace

Global Search

6. Screen Layout

--------------------------------------------------------

Today's Demo Summary

--------------------------------------------------------

Demo Request Queue

--------------------------------------------------------

Assigned Demos

--------------------------------------------------------

Demo Details

--------------------------------------------------------

Roadmap Submission

--------------------------------------------------------

7. Components

A. Today's Summary

Displays

Today's Demos

Upcoming Demos

Completed Today

Rescheduled

Pending Tutor Assignment

B. Demo Request Queue

Displays demo requests received from Sales.

Columns

Request Time

Parent

Student

Subject

Preferred Date

Preferred Time

Sales Executive

Priority

Buttons

Assign Tutor

Open Request

C. Assigned Demo List

Displays all scheduled demos.

Columns

Demo Number

Student

Subject

Tutor

Date

Time

Meeting Link

Demo Status

D. Demo Details Panel

Displays

Parent Information

Parent Name

Phone

WhatsApp

Student Information

Student Name

Grade

Subjects

Preferred Class Time

Communication Language

Demo Information

Subject

Assigned Tutor

Meeting Link

Scheduled Date

Scheduled Time

Demo Status

E. Roadmap & Recommendation Panel

Displays

Student Strengths

Student Weaknesses

Recommended Weekly Classes

Recommended Hours

Suggested Learning Plan

Tutor Recommendation

Additional Remarks

8. Search

Search by

Student Name

Parent Name

Student ID

Demo Number

Tutor Name

9. Filters

Demo Status

Date

Subject

Tutor

Sales Executive

Priority

10. Tables

Demo Request Queue

| Request Time | Student | Subject | Preferred Time | Sales | Status |

Assigned Demo Table

| Demo No | Student | Tutor | Date | Time | Status |

11. Buttons

Primary

Assign Tutor

Change Tutor

Reschedule Demo

Generate Meeting Link

Mark Attendance

Complete Demo

Submit Roadmap

Secondary

Open Student

Refresh

Copy Meeting Link

12. Forms

Tutor Assignment Form

Fields

Tutor

Subject

Date

Time

Remarks

Reschedule Form

Fields

New Date

New Time

Reason

Attendance Form

Fields

Tutor Attended

Parent Attended

Student Attended

Demo Coordinator Attended

Roadmap Form

Fields

Strengths

Weaknesses

Recommended Weekly Classes

Expected Learning Duration

Tutor Recommendation

Additional Notes

13. Validation Rules

Tutor must be available for the selected time.

Demo cannot be completed without attendance.

Roadmap submission is mandatory before marking the demo as completed.

Demo Coordinator may reschedule a demo only in approved emergency situations.

Emergency rescheduling by the Demo Department must be communicated to Sales at least 1 hour before the scheduled demo, matching your documented business rule.

Multiple demos are allowed for the same student when required for different subjects.

14. Actions

Users can

View Demo Requests

Assign Tutor

Generate Meeting Link

Update Demo Schedule

Record Attendance

Submit Roadmap

Complete Demo

Open Student Profile

15. Business Rules

Every Demo Request originates from the Sales Workspace.

Sales collects the parent's preferred date and time.

Demo Coordinator assigns the tutor.

Tutors do not access the Revenue Engine.

The Demo Department owns scheduling after receiving the request.

A completed roadmap is mandatory before the student returns to Sales.

Every Demo has its own unique Demo Number.

16. Automations

Automatically

Create a Demo record when Sales submits a request.

Notify the Demo Coordinator of new requests.

Generate the Demo Number.

Update the Demo Status after each action.

Return completed demos to the Sales Workspace.

Record all actions in the Activity Log.

17. Notifications

Notify

Demo Coordinator

New Demo Request

Tutor Assignment Pending

Demo Starting in 30 Minutes

Sales Executive

Tutor Assigned

Meeting Link Ready

Demo Rescheduled

Demo Completed

Roadmap Submitted

18. Empty States

No Demo Requests

"No demo requests available."

No Assigned Demos

"No demos scheduled."

19. Error States

Unable to assign tutor.

Unable to generate meeting link.

Unable to save roadmap.

Unable to complete demo.

20. Success States

Tutor assigned successfully.

Meeting link generated.

Demo completed.

Roadmap submitted.

21. Related Screens

Sales Workspace

Demo Dashboard

Demo Profile

Student Profile

Admission Profile

Global Search

22. Performance Requirements

Load all demo requests in under 2 seconds.

Support calendar and list views.

Automatically refresh when new requests arrive.

Allow simultaneous management of multiple demo sessions.

23. Security Rules

Only the Demo Coordinator can assign tutors or complete demo records.

Sales has read-only access after submitting the request.

Tutors have no system access; they receive only the meeting details externally.

Every scheduling change, assignment, attendance update, and roadmap submission is recorded in the Activity Log.