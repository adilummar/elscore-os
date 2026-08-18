Revenue Engine Workflow & Automation Rules v1.0
Document Information

1. Marketing
Trigger
Marketing creates a new Marketing Lead Entry.
System Actions
Generate Marketing Lead ID.
Save campaign information.
Save source, campaign, ad set and creative.
Record creation timestamp.
Create an Operational Lead.
Set Lead Status = Qualified or Non-Qualified according to qualification rules.
Add Activity Log entry.

2. Lead Assignment
Trigger
Operational Lead created.
System Actions
Keep Lead unassigned until a Sales Head or Operations assigns it (or your future assignment rule).
Record assignment date and time.
Start the 5-minute first-response SLA timer.
Notify the assigned Sales Executive.
Log the assignment.

3. First Contact
Trigger
Sales records the first contact.
System Actions
Stop the SLA timer.
Save Last Contact Date.
Prompt for Next Follow-up.
Update Activity Log.
If no first contact is recorded within 5 minutes during working hours:
Flag the lead as an SLA breach.
Notify the Sales Head.

4. Follow-up
Trigger
Sales records a follow-up.
System Actions
Update Last Contact Date.
Update Next Follow-up Date.
Add Follow-up to Timeline.
Add Activity Log entry.

5. Demo Booking
Trigger
Sales books a demo.
System Actions
Generate Demo ID.
Create Demo record.
Update Lead Status = Demo Booked.
Notify the Demo Coordinator.
Add Activity Log entry.

6. Demo Assignment
Trigger
Demo Coordinator assigns a tutor.
System Actions
Save Tutor.
Save Date and Time.
Save Meeting Link.
Notify Sales.
Notify Parent (future integration).
Log assignment.

7. Demo Completion
Trigger
Demo Coordinator completes the demo.
System Actions
Update Demo Status = Completed.
Save Assessment.
Save Roadmap.
Save Recommendation.
Return the student to the Sales Workspace.
Notify Sales.
Log completion.

8. Interested
Trigger
Sales marks the student as Interested.
System Actions
Enable Admission Creation.
Update Lead Status.
Log status change.

9. Admission Creation
Trigger
Sales creates an admission.
System Actions
Generate Admission ID.
Create Admission record.
Link Admission to Student.
Link Admission to Parent.
Save commercial information.
Log creation.

10. Payment Recording
Trigger
Finance records a payment.
System Actions
Generate Payment ID.
Save transaction.
Allocate payment.
Update Paid Amount.
Update Outstanding Amount.
Update Payment Status.
Log transaction.

11. Academic Transfer
Trigger
Sales submits Academic Transfer.
System Actions
Generate Transfer ID.
Copy Parent Information.
Copy Student Information.
Copy Admission Information.
Copy Demo Recommendation.
Notify Academic.
Update Handover Status.
Log submission.

12. Academic Receipt
Trigger
Academic acknowledges the transfer.
System Actions
Update Handover Status = Received.
Lock Sales editing.
Notify Sales.
Log acknowledgement.

13. Class Starts
Trigger
Academic starts the first class.
System Actions
Update Admission Status = Active.
Record Start Date.
Notify Sales (optional).
Log activation.

14. Class Completion
Trigger
Tutor records a completed class (Academic module).
System Actions
Deduct completed hours from Remaining Hours.
Refresh Remaining Hours in the Admission Profile.
Update Student Profile.
Log the class completion.

15. Renewal Reminder
Trigger
Remaining classes = 3.
System Actions
Update Renewal Status = Renewal Due.
Notify Sales.
Notify Mentor (Academic).
Log reminder.

16. Admission Expiry
Trigger
Remaining hours = 0.
System Actions
Update Admission Status = Expired.
Update Renewal Status = Overdue.
Notify Sales.
Notify Mentor.
Log expiry.

17. Lead Reactivation
Trigger
Lost lead reaches 3 months.
System Actions
Change Lead Status to Qualified.
Move Lead to the active work queue.
Preserve all previous history.
Log reactivation.

18. Activity Logging
The system automatically logs:
Record creation
Record updates
Status changes
Assignments
Demo booking
Demo completion
Admission creation
Payment recording
Academic transfer
Academic acknowledgement
Class activation
Admission expiry
Renewals
Each log stores:
Date & Time
User
Module
Record ID
Action
Previous Value
New Value (where applicable)

19. Global Rules
Every automation must:
Validate user permissions before execution.
Execute as a single transaction where possible.
Roll back changes if a critical step fails.
Record failures in the system log.
Never delete operational records automatically