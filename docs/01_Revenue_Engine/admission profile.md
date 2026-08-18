Screen Specification 10

Admission Profile

This is one of the most important screens in El Score OS.

The admission is the commercial contract between El Score and the student.

Everything commercial revolves around this record.

1. Screen Information

2. Purpose

The Admission Profile stores every commercial detail related to a student's enrollment.

It tracks purchased hours, pricing, offers, payment status, renewal progress and academic handover.

Unlike the Student Profile, which focuses on the learner, this screen focuses on the agreement.

3. Users

4. Permissions

Sales Executive

Can

Create Admission

Edit before payment lock

Submit Academic Handover

Cannot

Edit after payment lock

Finance

Can

View Admission

Update Payment Status

Record Payment Allocations

Cannot

Modify pricing

Academic

Can

View Admission

Adjust Purchased Hours (approved operational changes only)

Cannot

Modify commercial pricing

CEO

Full access.

5. Navigation

Accessible from

Sales Workspace

Student Profile

Parent Profile

Global Search

Payment Module

6. Screen Layout

--------------------------------------------------------

Admission Summary

--------------------------------------------------------

Commercial Details

--------------------------------------------------------

Payment Summary

--------------------------------------------------------

Hours Summary

--------------------------------------------------------

Academic Handover

--------------------------------------------------------

Timeline

--------------------------------------------------------

Activity Log

--------------------------------------------------------

7. Components

A. Admission Summary

Displays

Admission ID

Student

Parent

Admission Status

Payment Status

Renewal Status

B. Commercial Details

Displays

Purchased Hours

Hourly Rate

Currency

CEO Approved Offer

Discount

Final Amount

Initial Payment Plan

C. Payment Summary

Displays

Total Amount

Paid Amount

Outstanding Amount

Last Payment Date

Payment Status

Button

Open Payment History

D. Hours Summary

Displays

Purchased Hours

Consumed Hours (calculated from completed classes)

Remaining Hours (calculated)

Renewal Reminder Status

E. Academic Handover

Displays

Handover Status

Assigned Tutor

Preferred Class Time

Handover Date

F. Timeline

Chronological history

Examples

Admission Created

Payment Received

Hours Increased

Hours Expired

Renewal Completed

G. Activity Log

Displays every modification made to this Admission.

8. Search

No internal search required.

Single-record screen.

9. Filters

Not applicable.

10. Tables

Payment Summary

| Payment Date | Amount | Currency | Method | Status |

Timeline

| Date | Event | User |

Activity Log

| Date | User | Action | Description |

11. Buttons

Primary

Edit Admission (before payment lock only)

Open Payment History

Submit Academic Handover

Renew Admission

Secondary

Refresh

Print Admission Summary (future)

12. Forms

Admission Form

Fields

Student

Purchased Hours

Hourly Rate

Currency

CEO Approved Offer

Discount

Final Amount

Initial Payment

Payment Plan

Remarks

13. Validation Rules

Student can have only one active Admission.

Purchased Hours must be greater than zero.

Discount requires CEO approval.

Currency must be AED or INR.

Admission cannot be edited after payment lock by Sales.

Remaining Hours are system calculated and cannot be edited.

14. Actions

Users can

View Admission

Edit Admission (permission-based)

View Payment Summary

Renew Admission

Submit Academic Handover

Open Student Profile

Open Payment History

15. Business Rules

One Student has one active Admission.

Admission is created after Academic receives the student.

Admission may exist before full payment.

Admission becomes Active once classes start.

Admission expires when purchased hours are consumed.

Renewals continue under the same Admission.

Remaining Hours are calculated, never manually entered.

16. Automations

Automatically

Calculate Remaining Hours.

Update Payment Status after Finance records payments.

Trigger renewal reminder when 3 classes remain.

Mark Admission as Expired when hours reach zero.

Record all changes in the Activity Log.

17. Notifications

Display alerts for

Initial Payment Pending

Partial Payment

Renewal Required

Admission Expired

Academic Handover Pending

18. Empty States

No Payment

"No payment has been recorded."

No Academic Handover

"Academic handover has not been completed."

19. Error States

Unable to update Admission.

Unable to calculate Remaining Hours.

Unable to retrieve Payment Summary.

20. Success States

Admission created.

Admission updated.

Renewal completed.

Academic handover submitted.

21. Related Screens

Student Profile

Parent Profile

Sales Workspace

Payment Entry

Payment History

Academic Transfer

Global Search

22. Performance Requirements

Load Admission Profile in under 2 seconds.

Automatically refresh calculated fields after payment or class updates.

Timeline updates without page reload.

23. Security Rules

Sales loses edit access after payment lock.

Finance can update only financial information.

Academic may adjust hours only according to approved business rules.

CEO has unrestricted access.

Every change is permanently recorded in the Activity Log.