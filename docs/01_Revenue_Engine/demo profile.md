Screen Specification 09

Demo Profile

1. Screen Information

2. Purpose

The Demo Profile is the master record for a single Demo.

It stores all information related to scheduling, tutor assignment, attendance, assessment, roadmap preparation, and recommendations.

Each Demo has its own unique Demo Number and remains permanently linked to the Student.

3. Users

4. Permissions

Demo Coordinator

Can

Edit Demo

Assign Tutor

Update Meeting Details

Record Attendance

Record Assessment

Submit Roadmap

Complete Demo

Sales Executive

Can

View Demo

View Meeting Details

View Roadmap

View Recommendation

Cannot edit Demo.

Academic Executive

Read-only.

CEO

Read-only.

5. Navigation

Accessible from

Demo Management

Sales Workspace

Student Profile

Global Search

6. Screen Layout

---------------------------------------------------------

Demo Summary

---------------------------------------------------------

Scheduling Information

---------------------------------------------------------

Attendance

---------------------------------------------------------

Assessment

---------------------------------------------------------

Roadmap

---------------------------------------------------------

Recommendation

---------------------------------------------------------

Activity Log

---------------------------------------------------------

7. Components

A. Demo Summary

Displays

Demo Number

Demo Status

Student

Parent

Subject

Assigned Tutor

Demo Coordinator

B. Scheduling Information

Displays

Scheduled Date

Scheduled Time

Meeting Link

Created By

Last Updated

Buttons

Copy Meeting Link

Reschedule Demo

C. Attendance

Displays

Tutor Attended

Student Attended

Parent Attended

Demo Coordinator Attended

D. Assessment

Displays

Student Strengths

Student Weaknesses

Learning Level

Communication Ability

Tutor Notes

E. Roadmap

Displays

Recommended Weekly Classes

Recommended Hours

Expected Learning Duration

Suggested Study Plan

Preferred Tutor Requirements

F. Recommendation

Displays

Recommended to Join

Requires Another Demo

Not Recommended

Remarks

G. Activity Log

Displays

Date

User

Action

Description

8. Search

No global search within this screen.

Navigation comes from Demo Management or Global Search.

9. Filters

Not required.

Single-record screen.

10. Tables

Activity Log

| Date | User | Action | Description |

11. Buttons

Primary

Edit Demo

Assign Tutor

Reschedule Demo

Save Assessment

Submit Roadmap

Complete Demo

Secondary

Copy Meeting Link

Refresh

Open Student Profile

12. Forms

Scheduling Form

Date

Time

Meeting Link

Tutor

Remarks

Attendance Form

Tutor Attended

Student Attended

Parent Attended

Demo Coordinator Attended

Assessment Form

Strengths

Weaknesses

Learning Level

Tutor Notes

Roadmap Form

Recommended Weekly Classes

Recommended Hours

Expected Duration

Study Plan

Preferred Tutor

Remarks

Recommendation Form

Recommendation

Remarks

13. Validation Rules

Tutor must be assigned before the Demo.

Meeting link is mandatory.

Attendance must be completed before the Demo can be marked Completed.

Roadmap submission is mandatory.

Recommendation is mandatory.

Demo cannot be completed until all required sections are saved.

14. Actions

Users can

View Demo

Update Scheduling

Record Attendance

Save Assessment

Submit Roadmap

Record Recommendation

Complete Demo

15. Business Rules

Every Demo has a unique Demo Number.

One Student may have multiple Demo records.

Different subjects require separate Demo records.

Roadmap is mandatory before returning the student to Sales.

Tutors do not log into El Score OS.

16. Automations

Automatically

Update Demo Status.

Record every edit in the Activity Log.

Notify Sales when the Demo is completed.

Lock the Demo after completion, allowing only authorized users to edit if required.

17. Notifications

Notify Sales when

Tutor Assigned

Demo Rescheduled

Demo Completed

Roadmap Submitted

Notify Demo Coordinator when

Demo starts in 30 minutes.

Tutor assignment is missing.

18. Empty States

No Roadmap

"Roadmap has not been prepared."

No Assessment

"Assessment pending."

19. Error States

Unable to save attendance.

Unable to save roadmap.

Unable to complete demo.

20. Success States

Attendance saved.

Assessment saved.

Roadmap submitted.

Demo completed.

21. Related Screens

Demo Management

Sales Workspace

Student Profile

Admission Profile

Global Search

22. Performance Requirements

Load Demo Profile in under 2 seconds.

Save assessment and roadmap without page reload.

Refresh status immediately after updates.

23. Security Rules

Only the Demo Coordinator may modify Demo records.

Sales has read-only access after submission.

Academic and CEO have read-only access.

All changes are recorded in the Activity Log.

Completed Demo records are locked from routine editing.