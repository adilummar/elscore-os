Screen Specification 13

Academic Transfer

1. Screen Information

2. Purpose

The Academic Transfer screen ensures every enrolled student is handed over to the Academic Department with complete, verified information.

The transfer includes all operational details required for onboarding, tutor assignment, timetable planning, and class commencement.

Once the transfer is completed, ownership of the student's academic journey moves to the Academic Department.

3. Users

4. Permissions

Sales Executive

Can

Create Academic Transfer

Edit before submission

Submit Transfer

Cannot edit after Academic acknowledges receipt.

Academic Executive

Can

View Transfer

Acknowledge Receipt

Add onboarding remarks

Mark onboarding started

Cannot modify Sales or commercial information.

CEO / Operations

Read-only.

5. Navigation

Accessible from

Sales Workspace

Admission Profile

Student Profile

Global Search

6. Screen Layout

------------------------------------------------------

Transfer Summary

------------------------------------------------------

Parent Information

------------------------------------------------------

Student Information

------------------------------------------------------

Admission Information

------------------------------------------------------

Demo Recommendation

------------------------------------------------------

Tutor & Schedule Information

------------------------------------------------------

Transfer Checklist

------------------------------------------------------

Remarks

------------------------------------------------------

Transfer Timeline

------------------------------------------------------

Activity Log

------------------------------------------------------

7. Components

A. Transfer Summary

Displays

Transfer ID

Student

Parent

Admission ID

Transfer Status

Submitted By

Submitted Date

B. Parent Information

Displays

Parent Name

Phone Number

WhatsApp Number

Country

Preferred Contact Method

C. Student Information

Displays

Student Name

Student ID

Grade

Syllabus

Subjects

Communication Language

D. Admission Information

Displays

Admission Status

Purchased Hours

Hourly Rate

Initial Payment Status

Payment Completion Status

Preferred Class Timing

E. Demo Recommendation

Displays

Strengths

Weaknesses

Recommended Weekly Classes

Expected Learning Duration

Demo Coordinator Remarks

F. Tutor & Schedule Information

Displays

Recommended Tutor (if assigned)

Preferred Class Days

Preferred Class Time

Time Zone (if applicable)

G. Transfer Checklist

Checklist Items

Parent Information Verified

Student Information Verified

Admission Created

Initial Payment Recorded / Approved to Start

Demo Completed

Roadmap Attached

Tutor Recommendation Available

Preferred Timing Available

H. Remarks

Displays

Sales Remarks

Academic Remarks

I. Transfer Timeline

Displays

Transfer Created

Submitted

Received

Onboarding Started

J. Activity Log

Displays

Date

User

Action

Description

8. Search

Search by

Transfer ID

Student ID

Student Name

Admission ID

Parent Name

9. Filters

Transfer Status

Submitted Date

Sales Executive

Academic Executive

Grade

Subject

10. Tables

Transfer Checklist

| Item | Status |

Timeline

| Date | Event | User |

Activity Log

| Date | User | Action | Description |

11. Buttons

Primary

Save Draft

Submit Transfer

Acknowledge Receipt

Mark Onboarding Started

Secondary

View Student

View Admission

View Demo Profile

Refresh

12. Forms

Academic Transfer Form

Fields

Student

Admission

Preferred Class Time

Recommended Tutor

Sales Remarks

Academic Remarks

13. Validation Rules

Admission must exist before transfer.

Demo must be completed.

Roadmap must be available.

Student information must be complete.

Parent information must be complete.

Transfer cannot be submitted twice.

Academic cannot acknowledge an incomplete transfer.

14. Actions

Users can

Create Transfer

Save Draft

Submit Transfer

View Related Records

Acknowledge Receipt

Start Onboarding

15. Business Rules

Transfer is created only after the student is ready to begin classes.

Students may start classes even if the initial monthly payment is not fully completed, according to El Score's business policy.

Academic cannot reject a transfer.

Academic receives the transfer through the designated Academic WhatsApp group and proceeds with onboarding.

Sales ownership ends once the transfer is acknowledged by Academic, except for continuing payment follow-up if an initial balance remains.

Each admission has only one Academic Transfer record.

16. Automations

Automatically

Generate Transfer ID.

Copy verified Parent, Student, Admission, and Demo data into the transfer.

Notify the Academic Department when submitted.

Update Academic Handover Status.

Record all actions in the Activity Log.

Lock the transfer after Academic acknowledges receipt.

17. Notifications

Notify Academic

New Transfer Submitted

Student Ready to Start

Notify Sales

Transfer Received

Onboarding Started

Notify CEO / Operations

Transfer Pending for more than 24 hours

18. Empty States

No Transfer

"No academic transfer has been created."

No Demo Recommendation

"Demo recommendation is missing."

19. Error States

Unable to submit transfer.

Required information missing.

Academic acknowledgement failed.

20. Success States

Transfer saved.

Transfer submitted.

Academic acknowledged receipt.

Onboarding started.

21. Related Screens

Sales Workspace

Student Profile

Admission Profile

Demo Profile

Parent Profile

Global Search

22. Performance Requirements

Transfer screen loads in under 2 seconds.

Submission updates the Academic Handover Status immediately.

All linked records open without additional searches.

23. Security Rules

Sales can edit only before submission.

Academic can only update onboarding-related fields.

Commercial information is read-only for Academic.

Every submission, acknowledgement, and onboarding action is permanently recorded in the Activity Log.