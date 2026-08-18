# Revenue Engine Business Rules v1.0
## Document Information

## 1. Lead Rules
### BR-001 Lead Creation
- Every enquiry submitted through an approved marketing source shall create a new Marketing Lead Entry.
- Every Marketing Lead Entry receives a unique Lead ID.
- Every Marketing Lead Entry stores its own marketing attribution data.
- Every Marketing Lead Entry is retained for marketing reporting and campaign performance analysis.

### BR-002 Existing Parent Rule
If a newly created Marketing Lead belongs to an existing Parent already registered in the system:
- The Marketing Lead Entry shall still be created.
- The Marketing Lead Entry shall be linked to the existing Parent.
- A new Sales Executive shall not be assigned automatically.
- Marketing reporting shall count the new submission independently.
- Operational history shall continue under the existing Parent.

### BR-003 Parent Rule
- One Parent may have multiple Students.
- Parent information shall exist only once.
- Every Student under the same Parent shall maintain an independent admission record.
- Every Student shall have independent academic records, payment records, demo records, and class records.

### BR-004 Student Rule
- One Student belongs to one Parent.
- One Student may have only one active package at a time.
- A Student cannot have multiple active admissions simultaneously.

### BR-005 Lead Ownership
- Every operational Lead shall have exactly one assigned Sales Executive.
- Lead reassignment is not permitted.
- Multiple Sales Executives cannot own the same Lead simultaneously.

### BR-006 Lead Lifecycle
A Lead shall become Inactive when:
- No meaningful progress occurs for two months.
Inactive Leads shall be treated as Fresh Leads only after three months.

## 2. Qualification Rules
### BR-007 Qualified Lead
A Lead is Qualified only when the customer is seeking online tuition services offered by El Score Academy.

### BR-008 Non-Qualified Lead
A Lead shall be marked non-qualified when the enquiry falls outside El Score's services.

### BR-009 Nurture
A Lead shall be moved to Nurture when:
- Admission is possible in the future.
- Timing is unsuitable.
- Parent requests follow-up later.
- Budget discussions remain open.

### BR-010 Junk Lead
Spam, fake enquiries, duplicate invalid enquiries and irrelevant submissions shall be marked Junk.

## 3. Sales Rules
### BR-011 Sales Ownership
The assigned Sales Executive owns the Lead until:
- Academic Handover is completed, and
- Initial payment responsibility is fulfilled.

### BR-012 Sales Editing Rights
Sales may edit Lead information only before Academic Handover.
After Academic Handover:
- Sales shall have read-only access.
- Sales may continue payment follow-up.
- Sales cannot modify admission information.

### BR-013 Admission Rule
Admission can occur only after:
- Demo completion.
- Student marked Interested.
- Parent confirms admission.

### BR-014 Existing Customer Admission
When an existing Parent wishes to admit another Student:
- A new Marketing Lead shall not be created.
- A new Student Admission shall be created under the existing Parent.
- Coordination may begin from:
- Sales Department, or
- Mentor.
- If initiated by Mentor:
- Mentor coordinates with Demo Department.
- Demo Department schedules and conducts Demo.
- Revenue Engine continues from Demo onward.

## 4. Demo Rules
### BR-015 Demo Eligibility
Only Qualified Leads are eligible for Demo scheduling.

### BR-016 Demo Scheduling
Sales Department is responsible for:
- Collecting Parent availability.
- Confirming preferred date.
- Confirming preferred time.
- Booking Demo.
Demo Department is responsible for:
- Assigning Tutor.
- Creating meeting.
- Sharing meeting details with Sales.
Sales communicates the final Demo details to the Parent.

### BR-017 Multiple Student Rule
One Parent may have multiple Students.
Each Student shall have:
- Separate Demo.
- Separate Roadmap.
- Separate Recommendation.

### BR-018 Multiple Subject Rule
Different Subjects may require separate Demos.
Each Demo shall maintain its own independent record.

### BR-019 Demo Completion
A Demo is considered completed only when:
- Student attended.
- Assigned Tutor attended.
- Demo Coordinator attended.
- Academic Roadmap submitted.
- Tutor Recommendation submitted.

### BR-020 Mandatory Demo Output
Every completed Demo shall include:
- Student strengths.
- Student weaknesses.
- Expected learning duration.
- Expected weekly classes.
- Preferred class timings.
- Subject Roadmap.
- Tutor Recommendation.

### BR-021 Demo Rescheduling
Sales Department may reschedule a Demo based on Parent request.
Demo Department may request rescheduling only under emergency circumstances.
Emergency reschedule requests must be communicated to Sales at least 1 hour before the scheduled Demo.
Sales remains responsible for updating the Parent.

## 5. Lead Outcome Rules
### BR-022 Interested
A Lead becomes Interested only after:
- Successful Demo.
- Parent expresses willingness to proceed.

### BR-023 Lost Lead
A Lead shall be marked Lost when:
- Parent permanently declines admission.
- Parent joins another academy.
- Budget issues remain unresolved after Nurture.
- No response after continuous follow-up for approximately two months.

## 6. Package Rules
### BR-024 Package Rule
Each Student shall have exactly one Package.
Package modification is outside the Revenue Engine.

## 7. Payment Rules
### BR-025 Initial Payment
Initial payment may be:
- Full Payment.
- Approved Instalment.
- Approved One-Week Trial.

### BR-026 Class Before Payment
Students are permitted to begin classes before completing the full monthly payment according to El Score policy.

### BR-027 Payment Responsibility
Sales remains responsible for payment collection until the agreed initial payment obligation has been fulfilled.

### BR-028 Payment Delay
If payment remains incomplete after the permitted classes:
- Student classes shall stop.
- Sales shall continue payment follow-up.
- Academic shall suspend further classes until payment is completed.

### BR-029 Cancellation & Refund
Parents may cancel admission.
Refunds shall be processed after deducting the operational expenses already incurred for that admission according to El Score's refund policy.

## 8. Academic Handover Rules
### BR-030 Handover Eligibility
Academic Handover occurs only after:
- Admission confirmed.
- Student approved to start.

### BR-031 Mandatory Information
Academic receives:
- Student Name
- Parent Name
- Contact Number
- Grade
- Subjects
- Package
- Preferred Class Timing
- Student Strengths
- Student Weaknesses
- Subject Roadmap
- Recommended Tutor
- Payment Status

### BR-032 Academic Acceptance
Academic does not reject handover.
Missing information shall be collected internally by Academic through Mentor, Tutor, or Demo Department.

## 9. Status Rules
### BR-033 Lead Status
The Revenue Engine supports the following Lead Statuses:
- Qualified
- Non-Qualified
- Demo Booked
- Demo Rescheduled
- Demo Attended
- Interested
- Not Interested
- Nurture
- Enrolled
- Lost
- Junk
A Lead may have only one primary status at any given time.

## 10. Service Level Agreement (SLA)
### BR-034 Lead Response Time
During working hours:
- First contact shall occur within 5 minutes of Lead creation.

### BR-035 Demo Time Commitment
Demo Department shall conduct the Demo at the scheduled date and time.
Any emergency change must follow the Demo Rescheduling Rule.

## 11. Revenue Engine Rules
### BR-036 Parallel Ownership
During Demo:
- Sales and Demo jointly own the workflow.
During Payment Pending:
- Sales and Academic jointly own the workflow.
Each department remains responsible only for its assigned activities.

### BR-037 Revenue Engine Reopening
The Revenue Engine may be reopened whenever Sales intervention becomes necessary after Academic Handover, including:
- Pending payment.
- Cancellation.
- Re-admission.
- Additional Student admission.
- Other approved commercial activities.
