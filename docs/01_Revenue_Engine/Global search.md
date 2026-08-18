Screen Specification 01

Global Search

1. Screen Information

2. Purpose

The Global Search screen provides a single search interface that allows users to quickly locate Parents, Students, Leads, Admissions and related operational records without navigating through multiple modules.

It acts as the universal entry point into the Revenue Engine.

This screen reduces search time, prevents duplicate records, and ensures every department can immediately access the correct operational record.

3. Users

4. Permissions

CEO

Search everything

Open every profile

Operations

Search everything

Open every profile

Marketing

Can search

Parent

Marketing Lead

Cannot access

Payment

Academic

Sales Executive

Can search

Assigned Parents

Assigned Leads

Assigned Students

Cannot open other Sales Leads.

Sales Head

Can search all Sales records.

Demo Coordinator

Can search

Assigned Demos

Students

Academic

Can search

Students

Admissions

Finance

Can search

Students

Admissions

Payments

5. Navigation

Available from

Top Navigation Bar

Keyboard Shortcut (Future)

Dashboard Header

Always visible.

6. Screen Layout

----------------------------------------------------

Search Bar

----------------------------------------------------

Recent Searches

----------------------------------------------------

Matching Results

----------------------------------------------------

7. Components

Component 1

Global Search Bar

Purpose

Search entire Revenue Engine.

Component 2

Recent Searches

Displays

Last 10 searches.

Component 3

Search Results

Displays

Matching operational records.

Component 4

Quick Filters

Allows filtering search results.

8. Search

Users can search by

Parent

Parent ID

Parent Name

Phone Number

WhatsApp Number

Student

Student ID

Student Name

Lead

Lead ID

Admission

Admission ID

Demo

Demo ID

Payment

Payment ID

Search should support

Partial Match

Exact Match

Phone Number Search

ID Search

9. Filters

Results can be filtered by

Parent

Student

Lead

Admission

Demo

Payment

Users only see records they are authorized to access.

10. Search Result Card

Every result displays

Parent

Parent Name

Parent ID

Phone Number

Student

Student Name

Student ID

Grade

Admission

Admission Status

Lead

Lead Status

Payment

Payment Status (Finance & CEO only)

11. Buttons

Search

Execute search.

Open

Open selected record.

Clear

Clear search.

Filter

Open filter menu.

12. Forms

No forms.

Read-only search interface.

13. Validation Rules

Minimum search characters

2

Ignore

Uppercase

Lowercase

Spaces

Phone search

Accepts

+971

971

058

without affecting search accuracy.

IDs must support

P000012

S000145

L000052

etc.

14. Actions

User can

Search

Filter

Open Record

View Recent Searches

Clear Search

Nothing can be edited from this screen.

15. Business Rules

Only records permitted by user role shall appear.

Search shall return

Parent

Student

Lead

Admission

Demo

Payment

from one search.

One Parent with multiple Students shall display as

Parent

↓

Student 1

Student 2

Student 3

Selecting a Student shall always open the Student Profile.

16. Automations

Automatically

Store last 10 searches per user.

Automatically

Rank exact matches first.

Automatically

Rank ID searches above names.

Automatically

Hide unauthorized records.

17. Notifications

None.

18. Empty State

Display

"No matching records found."

Provide

Create New Lead

button only if user has permission.

19. Error State

Display

"Unable to complete search. Please try again."

20. Success State

Matching records displayed immediately.

21. Related Screens

Parent Profile

Student Profile

Lead Profile

Sales CRM Workspace

Admission Profile

Demo Profile

Payment History

22. Performance Requirements

First search result should appear in less than 1 second for typical datasets.

Search must support at least:

10,000 Parents

10,000 Students

20,000 Leads

10,000 Admissions

100,000 Activity Log records

Search results must paginate if they exceed the configured limit.

23. Security Rules

Users only see records permitted by their role.

Hidden records must not appear in search suggestions.

Every opened record is logged in the Activity Log with:

User

Date & Time

Record Type

Record ID