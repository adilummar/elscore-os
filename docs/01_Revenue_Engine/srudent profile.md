Screen Specification 05

Student Profile

1. Screen Information

2. Purpose

The Student Profile serves as the permanent record of an individual student.

It provides a centralized view of the student's personal information, academic details, admissions, demos, payment summary, and current operational status.

This screen remains the primary student record throughout the student's relationship with El Score.

3. Users

4. Permissions

Sales Executive

Can:

View Student

Edit student information before Academic Handover

View Demo

View Admission

View Payment Summary

Cannot:

Edit after Academic Handover

Demo Coordinator

Can:

View Student

View Academic Requirements

Access Demo Information

Cannot edit personal information.

Academic

Can:

View Student

Update Academic Information

Update Preferred Class Time

Update Subjects (Academic changes only)

View Admission

Finance

Read Only

Payment-related information only.

CEO / Operations

Full access.

5. Navigation

Accessible from

Global Search

Parent Profile

Lead Profile

Sales CRM Workspace

Admission Profile

Demo Profile

Academic Module (future)

6. Screen Layout

--------------------------------------------------------

Student Summary

--------------------------------------------------------

Personal Information

--------------------------------------------------------

Academic Information

--------------------------------------------------------

Admission Summary

--------------------------------------------------------

Demo History

--------------------------------------------------------

Payment Summary

--------------------------------------------------------

Timeline

--------------------------------------------------------

Activity Log

--------------------------------------------------------

7. Components

A. Student Summary

Displays

Student ID

Student Name

Student Status

Grade

Current Admission Status

Current Academic Status

B. Personal Information

Displays

Student Name

Gender

Date of Birth (Optional)

Grade

School

Country

Buttons

Edit Student

C. Academic Information

Displays

Syllabus

Subjects

Communication Language

Preferred Class Timing

Current Tutor (after handover)

Mentor (after handover)

D. Admission Summary

Displays

Admission ID

Admission Status

Purchased Hours

Remaining Hours (Calculated)

Hourly Rate

Currency

Payment Status

Renewal Status

Button

Open Admission Profile

E. Demo History

Displays

Every Demo completed for the student.

Columns

Demo Number

Subject

Tutor

Date

Status

Recommendation

Button

Open Demo

F. Payment Summary

Displays

Total Paid

Outstanding Balance

Last Payment Date

Payment Status

Read Only

G. Timeline

Chronological events

Examples

Student Created

Demo Scheduled

Demo Completed

Admission Created

Academic Handover

Renewal

H. Activity Log

Displays

Every modification made to the student record.

8. Search

Search inside profile by

Demo Number

Subject

Admission ID

9. Filters

Demo Status

Scheduled

Completed

Not Conducted

Admission Status

Pending

Active

Expired

Cancelled

10. Tables

Demo Table

| Demo | Subject | Tutor | Date | Status |

Admission Summary

| Admission ID | Hours | Remaining Hours | Status |

Activity Log

| Date | User | Action | Description |

11. Buttons

Primary

Edit Student

Open Admission

Open Demo

Secondary

Refresh

No payment editing.

No lead editing.

12. Forms

Student Information Form

Fields

Student Name

Grade

School

Gender

Date of Birth

Syllabus

Subjects

Communication Language

Preferred Class Timing

13. Validation Rules

Student belongs to exactly one Parent.

Student must have a unique Student ID.

Student cannot have multiple active Admissions.

Subjects may be updated only by Academic after handover.

Remaining Hours are system-calculated.

14. Actions

Users can

View Student

Edit Student (permission-based)

View Admission

View Demo History

View Payment Summary

View Timeline

15. Business Rules

One Student belongs to one Parent.

One Student has one active Admission.

A Student may have multiple Demo records.

Student remains Active across renewals.

Student Profile is permanent and is never deleted.

16. Automations

Automatically

Update Admission Summary.

Refresh Remaining Hours.

Update Payment Summary.

Refresh Timeline.

Record Activity Log.

17. Notifications

Display

Admission Expiring Soon

Payment Pending

Renewal Required

Read-only notifications.

18. Empty States

No Demo History

"No demo records available."

No Admission

"No admission has been created."

No Payments

"No payment history available."

19. Error States

Unable to load Student Profile.

Unable to update Student.

Unable to retrieve Admission.

20. Success States

Student updated successfully.

Academic information updated successfully.

21. Related Screens

Parent Profile

Lead Profile

Sales CRM Workspace

Demo Profile

Admission Profile

Payment History

Global Search

22. Performance Requirements

Load Student Profile in under 2 seconds.

Automatically refresh calculated fields after related updates.

Support multiple Demo records without performance issues.

23. Security Rules

Student records cannot be permanently deleted.

Sales loses edit permission after Academic Handover.

Academic gains edit permissions after handover for academic fields only.

Every view and modification is recorded in the Activity Log.