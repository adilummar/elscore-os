Screen Specification 12

Payment History

1. Screen Information

2. Purpose

The Payment History screen provides a read-only chronological record of all financial transactions related to a student's admission.

It enables Finance, Operations, and the CEO to review payment history, outstanding balances, instalment progress, refunds, and allocation details without modifying financial records.

3. Users

4. Permissions

Finance Executive

Can

View complete payment history

View allocations

View receipts

Print payment history

Export payment history

Cannot edit historical records from this screen.

CEO

Full access.

Operations

Read Only.

Sales

No access.

5. Navigation

Accessible from

Payment Entry

Admission Profile

Student Profile

Parent Profile

Global Search

6. Screen Layout

----------------------------------------------------

Payment Summary

----------------------------------------------------

Outstanding Balance

----------------------------------------------------

Payment History

----------------------------------------------------

Payment Allocation

----------------------------------------------------

Receipt History

----------------------------------------------------

Financial Timeline

----------------------------------------------------

Activity Log

----------------------------------------------------

7. Components

A. Payment Summary

Displays

Student

Parent

Admission

Purchased Hours

Currency

Total Admission Value

Total Paid

Outstanding Balance

Payment Status

B. Outstanding Balance

Displays

Remaining Amount

Remaining Hours

Next Expected Payment

Renewal Status

C. Payment History

Displays every payment transaction.

Each record contains

Payment ID

Payment Date

Amount

Currency

Payment Method

Transaction Reference

Payment Status

D. Payment Allocation

Displays

Payment ID

Admission

Student

Allocated Amount

E. Receipt History

Displays

Receipt Number

Upload Date

Uploaded By

Button

View Receipt

F. Financial Timeline

Displays

Admission Created

Initial Payment

Instalments

Refunds

Renewals

Payment Completion

G. Activity Log

Displays every financial activity.

8. Search

Search by

Payment ID

Receipt Number

Transaction Reference

9. Filters

Date Range

Payment Method

Currency

Payment Status

Admission

Student

10. Tables

Payment History

| Payment ID | Date | Amount | Method | Status |

Allocation Table

| Payment ID | Admission | Amount |

Activity Log

| Date | User | Action |

11. Buttons

Primary

View Receipt

Export History

Print History

Secondary

Open Admission

Open Student

Refresh

No editing buttons.

12. Forms

No forms.

Read-only screen.

13. Validation Rules

Payment history cannot be modified from this screen.

All calculations are system-generated.

Outstanding balance must always equal Total Admission Value minus Total Paid.

14. Actions

Users can

View payment history

View receipts

Export history

Print history

Open related Admission

Open Student Profile

15. Business Rules

Every payment transaction is permanent.

Multiple payment records may exist for one admission.

Payment allocations must equal the recorded payment amount.

Refunds remain visible in the payment history.

Historical payment records cannot be deleted.

16. Automations

Automatically

Refresh payment summary after new payments.

Recalculate outstanding balance.

Update payment status.

Refresh renewal indicators.

Record all financial events in the Activity Log.

17. Notifications

Display indicators for

Outstanding Balance

Partial Payment

Renewal Due

Refund Processed

No notifications are generated from this screen.

18. Empty States

No Payments

"No payment history available."

No Receipts

"No receipts have been uploaded."

19. Error States

Unable to load payment history.

Unable to retrieve receipt.

Unable to generate report.

20. Success States

History exported successfully.

Receipt opened successfully.

Report generated successfully.

21. Related Screens

Payment Entry

Admission Profile

Student Profile

Parent Profile

Global Search

22. Performance Requirements

Load payment history in under 2 seconds.

Display complete financial history for a student without page reload.

Support export of large payment histories.

23. Security Rules

Only Finance and the CEO have full access.

Operations have read-only access.

Sales has no access.

Historical payment records cannot be edited or deleted from this screen.

Every access to financial records is logged in the Activity Log.