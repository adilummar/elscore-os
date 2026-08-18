Revenue Engine Status Systems v1.0

Document Information

Status System Principles

Every operational record shall have exactly one current status.

Every status must represent a specific business state.

Status changes shall follow approved transition rules.

Every status change shall be recorded in the Activity Log.

Status history shall never be deleted.

One status shall never represent multiple business meanings.

1. Marketing Lead Entry Status

Purpose

Track the lifecycle of every marketing submission.

2. Lead Status

Purpose

Track the operational sales journey.

Lifecycle

Qualified

        ↓

Demo Booked

        ↓

Demo Rescheduled (if required)

        ↓

Demo Attended

        ↓

Interested

        ↓

Enrolled

Alternative outcomes

Qualified

        ↓

Not Interested

        ↓

Nurture

        ↓

Interested

Qualified

        ↓

Lost

Non-Qualified

Junk

Status Definitions

3. Demo Status

Purpose

Track every Demo independently.

4. Admission Status

Purpose

Track the commercial and academic lifecycle of the admission.

Business Rule

Admission Status shall never represent payment status.

An Admission may remain Active while Payment Status is Pending or Partially Paid.

5. Payment Status

Purpose

Track the financial status of an admission.

Business Rule

Payment Status is independent of Admission Status.

6. Payment Item Status

Purpose

Track allocation of payments.

7. Academic Handover Status

Purpose

Track responsibility transfer between Revenue Engine and Academic Department.

8. Student Status

Purpose

Track the student's overall learning relationship with El Score.

Business Rule

Students who renew remain Active.

Student Status does not become Completed simply because an Admission expires.

9. Parent Status

Purpose

Track the customer's relationship with El Score.

10. Employee Status

Purpose

Track employee availability.

11. Task Status

Purpose

Track operational work.

12. Activity Log Status

No lifecycle.

Every Activity Log entry is permanent.

No status is required.

Status Transition Rules

Every operational entity may have only one active status at any given time.

Status changes shall only follow approved business transitions.

Every transition record:

Previous Status

New Status

Changed By

Date & Time

Status history shall never be deleted.

Invalid status transitions are not permitted.

Related Business Rules

Lead reaches its final Revenue Engine status at Enrolled.

Admission becomes Active once the student begins learning, regardless of payment completion.

Payment collection is controlled by Payment Status, not Admission Status.

Admission becomes Expired when purchased hours are fully consumed.

The system shall automatically trigger renewal reminders when 3 classes remain before the admission reaches Expired.

Payment reminders and renewal reminders are independent processes.

Student Status remains Active across renewals until the student permanently leaves El Score.

Academic Handover Status must reach Received before the Revenue Engine is considered fully completed.