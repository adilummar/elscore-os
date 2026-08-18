Screen Specification 04

Parent Profile

1. Screen Information

2. Purpose

The Parent Profile serves as the permanent customer record within El Score OS.

Unlike the Lead Profile, which focuses on a specific sales opportunity, the Parent Profile represents the long-term relationship with the customer across multiple admissions and students.

One Parent Profile remains active even after Leads are closed and Admissions are completed.

3. Users

4. Permissions

Sales Executive

Can

View Parent

Edit Parent Information

Add Student

View Students

Cannot

Edit after Academic Handover (except Parent contact details if permitted by policy)

Academic

Read Only

Finance

Read Only

CEO

Full Access

5. Navigation

Accessible from

Global Search

Lead Profile

Student Profile

Sales CRM Workspace

Admission Profile

6. Screen Layout

------------------------------------------------

Parent Summary

------------------------------------------------

Contact Information

------------------------------------------------

Students

------------------------------------------------

Admissions

------------------------------------------------

Payment Summary

------------------------------------------------

Communication Timeline

------------------------------------------------

Activity Log

------------------------------------------------

7. Components

A. Parent Summary

Displays

Parent ID

Parent Name

Parent Status

Country

Preferred Language

Total Students

Active Students

Total Admissions

Active Admissions

B. Contact Information

Displays

Mobile Number

WhatsApp Number

Email

Address (Optional)

Preferred Contact Method

Buttons

Call

WhatsApp

Copy Contact

Edit Contact

C. Student Section

Displays every student linked to this Parent.

Each Student Card

Student ID

Student Name

Grade

Current Admission Status

Current Academic Status

Buttons

View Student

Add Student

D. Admissions Section

Displays all admissions under this Parent.

Columns

Admission ID

Student

Admission Status

Purchased Hours

Remaining Hours (Calculated)

Payment Status

Renewal Status

Button

Open Admission

E. Payment Summary

Displays

Total Amount Paid

Outstanding Amount

Current Payment Status

Last Payment Date

Number of Payments

Finance data is read-only except for Finance users.

F. Communication Timeline

Displays

Calls

WhatsApp interactions (manual records)

Follow-ups

Important notes

Chronological order.

G. Activity Log

Displays

Date

User

Action

Description

8. Search

Search within Parent Profile by

Student Name

Student ID

Admission ID

9. Filters

Students

Active

Prospect

Completed

Cancelled

Admissions

Pending

Active

Expired

Cancelled

Payments

Paid

Partially Paid

Pending

Refunded

10. Tables

Student Table

| Student ID | Name | Grade | Status | Admission |

Admission Table

| Admission ID | Student | Hours Purchased | Hours Remaining | Payment Status | Admission Status |

Payment Summary Table

| Payment Date | Amount | Currency | Payment Method | Status |

Activity Table

| Date | User | Action | Description |

11. Buttons

Primary

Edit Parent

Add Student

Open Student

Open Admission

Secondary

Call

WhatsApp

Copy Phone

Refresh

No payment editing from this screen.

12. Forms

Parent Information Form

Fields

Parent Name

Mobile Number

WhatsApp Number

Email

Country

Preferred Language

Preferred Contact Method

Address (Optional)

Add Student Form

Fields

Student Name

Grade

Syllabus

Subjects

Communication Language

Preferred Class Time

13. Validation Rules

Parent mobile number must be unique.

Parent cannot be deleted if linked to Students.

Student must belong to only one Parent.

Duplicate Student names under the same Parent requires confirmation.

14. Actions

Users can

View Parent

Edit Parent Information

Add Student

View Students

View Admissions

View Payment Summary

View Communication History

View Activity Log

15. Business Rules

One Parent may have multiple Students.

Every Student maintains an independent Admission.

Parent information is shared across all linked Students.

Parent remains in the system even after all Admissions expire.

Payment records are summarized at the Parent level but managed within the Payment module.

16. Automations

Automatically

Update Student count.

Update Active Admission count.

Refresh Payment Summary after Finance updates.

Refresh Remaining Hours (calculated from completed classes).

Update Parent Status based on linked operational records.

17. Notifications

This screen does not generate notifications.

It only displays customer information.

18. Empty States

No Students

Display:

"No students linked to this parent."

Show Add Student button.

No Admissions

Display:

"No admissions available."

No Payment History

Display:

"No payment records available."

19. Error States

Unable to update Parent.

Unable to add Student.

Unable to retrieve Admission data.

Unable to load Payment Summary.

20. Success States

Parent updated successfully.

Student added successfully.

Contact details updated successfully.

21. Related Screens

Lead Profile

Student Profile

Sales CRM Workspace

Admission Profile

Payment History

Global Search

22. Performance Requirements

Load complete Parent Profile in under 2 seconds.

Support Parents with multiple Students and multiple Admissions without performance degradation.

Refresh summary information automatically after related updates.

23. Security Rules

Sales Executives may access only assigned Parents.

Academic and Finance have read-only access to customer information relevant to their work.

Every view and edit is recorded in the Activity Log.

Parent records cannot be permanently deleted; they may only be archived according to system policy.