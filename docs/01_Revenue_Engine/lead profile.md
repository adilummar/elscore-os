Screen Specification 03

1. Screen Information

2. Purpose

The Lead Profile stores the permanent operational information of a Lead.

It serves as the central reference for Parent and Student information throughout the Revenue Engine.

This screen is responsible for maintaining master data and historical records, not daily sales execution.

3. Users

4. Permissions

Sales Executive

Can:

View assigned Lead

Edit Lead before Academic Handover

Add Student

Update Parent Information

Update Student Information

Cannot:

View other Sales Leads

Edit after Academic Handover

5. Navigation

Accessible from:

Lead Dashboard

Lead List

Global Search

Sales CRM Workspace

6. Screen Layout

------------------------------------------------

Lead Summary

------------------------------------------------

Parent Information

------------------------------------------------

Student Information

------------------------------------------------

Marketing Information

------------------------------------------------

Lead Timeline

------------------------------------------------

Activity Log

------------------------------------------------

7. Components

A. Lead Summary

Displays

Lead ID

Lead Status

Assigned Sales Executive

Created Date

Last Updated

B. Parent Information

Displays

Parent ID

Parent Name

Phone

WhatsApp

Email

Country

Preferred Language

Buttons

Edit Parent

Call

WhatsApp

C. Student Information

Displays every student under this Parent.

Each Student Card

Student ID

Student Name

Grade

Subjects

Syllabus

Communication Language

Preferred Class Time

Buttons

Add Student

Edit Student

Open Student Profile

D. Marketing Information

Displays

Source

Campaign

Ad Set

Creative

Marketing Lead ID

Lead Creation Date

Read Only

E. Lead Timeline

Chronological history

Examples

Lead Created

Sales Assigned

Student Added

Parent Updated

Status Changed

F. Activity Log

Displays every edit performed on this Lead.

8. Search

Internal Search

Student Name

Student ID

9. Filters

Student Status

Lead Status

10. Tables

Student Table

| Student ID | Name | Grade | Subjects | Status |

Activity Table

| Date | User | Action | Description |

11. Buttons

Edit Parent

Add Student

Edit Student

Open Student

Refresh

Notice

No

Demo

Payment

Follow-up

Admission

Those belong elsewhere.

12. Forms

Parent Form

Student Form

Only.

13. Validation Rules

Parent phone unique.

Student belongs to Parent.

Student cannot exist twice under same Parent.

14. Actions

Update Parent

Add Student

Update Student

View Timeline

15. Business Rules

One Parent may have multiple Students.

Student records remain independent.

Marketing information is read-only.

Sales cannot edit after Academic Handover.

16. Automations

Automatically

Record edits.

Update Timeline.

Log Activity.

17. Notifications

None.

This screen shouldn't generate operational notifications.

18. Empty States

No Students

↓

Display Add Student.

19. Error States

Standard save/update errors.

20. Success States

Parent updated.

Student added.

Student updated.

21. Related Screens

Sales CRM Workspace

Student Profile

Global Search

22. Security

Every edit recorded.