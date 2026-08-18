Screen Specification 11

Payment Entry

1. Screen Information

2. Purpose

The Payment Entry screen enables the Finance Department to record and manage payments received from parents.

It supports full payments, partial payments, instalment payments, multiple admissions under one parent, and updates the financial status of admissions.

3. Users

4. Permissions

Finance Executive

Can

Create Payment

Edit Payment (until confirmed)

Allocate Payment

Upload Receipt

Confirm Payment

Issue Refund (Authorized Users Only)

CEO

Full Access

Operations

Read Only

Sales

No access to this screen.

5. Navigation

Accessible from

Admission Profile

Payment History

Finance Dashboard (Future)

Global Search

6. Screen Layout

-----------------------------------------------------

Payment Summary

-----------------------------------------------------

Admission Details

-----------------------------------------------------

Payment Entry Form

-----------------------------------------------------

Payment Allocation

-----------------------------------------------------

Receipt

-----------------------------------------------------

Activity Log

-----------------------------------------------------

7. Components

A. Payment Summary

Displays

Payment ID

Payment Date

Parent Name

Student Name

Admission ID

Currency

Payment Status

B. Admission Details

Displays

Purchased Hours

Hourly Rate

Final Amount

Paid Amount

Outstanding Amount

C. Payment Entry Form

Finance records payment.

D. Payment Allocation

Shows where the payment is allocated.

Supports:

One Payment

↓

Multiple Admissions

E. Receipt Section

Displays

Receipt Number

Receipt Upload

Verification Status

F. Activity Log

Shows every modification.

8. Search

Search by

Student ID

Parent Name

Parent Phone

Admission ID

Payment ID

9. Filters

Payment Status

Currency

Payment Method

Date Range

10. Tables

Payment Allocation

| Admission | Student | Amount Allocated |

Activity Log

| Date | User | Action |

11. Buttons

Primary

Record Payment

Allocate Payment

Confirm Payment

Upload Receipt

Secondary

Refresh

Open Admission

Open Student

12. Forms

Payment Entry Form

Fields

Parent

Student

Admission

Payment Date

Currency (AED / INR)

Amount Received

Payment Method

Transaction Reference

Receipt Upload

Remarks

Allocation Form

Fields

Admission

Amount Allocated

13. Validation Rules

Amount must be greater than zero.

Currency must be AED or INR.

Payment cannot exceed the outstanding balance.

Receipt upload is optional unless required by policy.

Allocation amount must equal the received amount.

14. Actions

Finance can

Record Payment

Allocate Payment

Confirm Payment

View Admission

View Student

View Parent

Upload Receipt

15. Business Rules

One payment may cover multiple admissions under the same parent.

Every payment belongs to one parent.

Every payment must be allocated before confirmation.

Payment updates the Admission Payment Status automatically.

Sales does not modify payment records.

16. Automations

Automatically

Generate Payment ID.

Update Admission Payment Status.

Update Parent Payment Summary.

Record Activity Log.

Notify relevant departments after confirmation.

17. Notifications

Notify

Sales

Initial payment received.

Payment completed.

Academic

Initial payment confirmed (if relevant to payment policy).

CEO

Refund processed.

18. Empty States

No Payment

"No payment has been recorded."

No Allocation

"Payment has not been allocated."

19. Error States

Unable to record payment.

Allocation mismatch.

Duplicate transaction reference.

20. Success States

Payment recorded.

Payment allocated.

Payment confirmed.

21. Related Screens

Admission Profile

Payment History

Student Profile

Parent Profile

Global Search

22. Performance Requirements

Record payment in under 5 seconds.

Payment confirmation updates related records immediately.

Support concurrent Finance users without duplicate allocations.

23. Security Rules

Only Finance can create or edit payments.

Confirmed payments are locked from editing except by authorized personnel.

Refunds require appropriate authorization.

Every financial action is permanently recorded in the Activity Log.