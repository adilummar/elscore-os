Screen Specification 14

Academic Handover History

1. Screen Information

2. Purpose

The Academic Handover History screen provides a centralized record of every academic transfer.

It allows management to verify that no student has been missed, delayed, or transferred with incomplete information.

This screen is designed for tracking and auditing, not editing.

3. Users

4. Permissions

Sales Executive

Can

View own submitted transfers

Track handover status

Cannot edit.

Academic Executive

Can

View all transfers

Update onboarding progress

View linked records

Cannot edit transfer details.

Operations Manager

Read-only with full visibility.

CEO

Full access.

5. Navigation

Accessible from

Academic Transfer

Student Profile

Admission Profile

Global Search

6. Screen Layout

------------------------------------------------------

Transfer Statistics

------------------------------------------------------

Filters

------------------------------------------------------

Academic Handover History

------------------------------------------------------

Transfer Timeline

------------------------------------------------------

Activity Log

------------------------------------------------------

7. Components

A. Transfer Statistics

Displays

Total Transfers

Pending

Received

Onboarding Started

Completed

Delayed Transfers

B. Filter Panel

Quick filters

Status

Date Range

Sales Executive

Academic Executive

Grade

Subject

C. Academic Handover Table

Displays every transfer.

D. Transfer Timeline

Displays the chronological progress of the selected transfer.

E. Activity Log

Displays every activity performed on the transfer.

8. Search

Search by

Transfer ID

Student ID

Student Name

Parent Name

Admission ID

9. Filters

Transfer Status

Pending

Shared

Received

Onboarding Started

Completed

Sales Executive

Academic Executive

Grade

Subject

Transfer Date

10. Tables

Academic Handover Table

Timeline Table

| Date | Event | User |

Activity Log

| Date | User | Action | Description |

11. Buttons

Primary

View Transfer

View Student

View Admission

Secondary

Refresh

Export Report

No edit buttons.

12. Forms

No forms.

This is a tracking screen.

13. Validation Rules

Transfer records are read-only.

Timeline events cannot be edited.

Completed transfers cannot be modified.

14. Actions

Users can

Search

Filter

Open Academic Transfer

Open Student Profile

Open Admission Profile

Export Report

15. Business Rules

Every admission has one Academic Transfer.

Transfer history is permanent.

Completed transfers remain archived.

Delayed transfers remain visible until onboarding begins.

Transfer history cannot be deleted.

16. Automations

Automatically

Update transfer statistics.

Refresh onboarding progress.

Archive completed transfers.

Record every status change in the Activity Log.

17. Notifications

Display indicators for

Pending Transfers

Delayed Transfers

Onboarding Started

Completed Transfers

No notifications are sent from this screen.

18. Empty States

No Transfers

"No academic transfers available."

No matching filters

"No records match the selected criteria."

19. Error States

Unable to load transfer history.

Unable to retrieve linked records.

Export failed.

20. Success States

Report exported successfully.

Transfer opened successfully.

21. Related Screens

Academic Transfer

Student Profile

Admission Profile

Parent Profile

Global Search

22. Performance Requirements

Load history in under 2 seconds.

Support filtering across thousands of transfers.

Export reports without affecting system performance.

23. Security Rules

Sales Executives can view only their own transfers.

Academic, Operations, and CEO have full visibility.

Records are immutable.

Every access is logged in the Activity Log.

Final Architectural Update

At this point, the Revenue Engine has become much leaner than the original design.

Lead Management

Global Search

Lead Dashboard

Lead Profile

Parent Profile

Student Profile

Lead Work Queue

Sales

Sales Workspace

Demo

Demo Management

Demo Profile

Admission

Admission Profile

Payment

Payment Entry

Payment History

Academic Handover

Academic Transfer

Academic Handover History