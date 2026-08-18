# Revenue Engine Business Process v1.0
## Document Information

## 1. Business Process Overview
The Revenue Engine manages the complete operational journey of every prospective customer from the moment a lead is generated until the student is successfully handed over to the Academic Department.
The process ensures every lead follows a standardized workflow, every department performs its responsibilities, and every transition is traceable.
Each stage defines:
- Purpose
- Owner
- Inputs
- Activities
- Outputs
- Transition Conditions
- Completion Criteria
The Revenue Engine is responsible only for admissions and revenue generation. Academic delivery begins after handover.

## 2. Overall Business Flow
Marketing
↓
Lead Created
↓
Sales Qualification
↓
Demo Scheduling
↓
Demo Conducted
↓
Sales Follow-up
↓
Interested
↓
Payment
↓
Academic Handover
↓
Revenue Engine Completed

## 3. Business Process Stages

### Stage 1 – Marketing
Purpose
Generate qualified enquiries and accurately capture all information required for the sales process.

Primary Owner
Marketing Executive

Input
Potential customer from any approved marketing source.

Activities
Campaign Planning
- Select target audience.
- Select campaign objective.
- Select platform.
- Select creative.
- Select offer.
- Select landing destination.
Campaign Execution
- Launch campaign.
- Monitor campaign performance.
- Optimize campaign based on performance.
- Pause underperforming campaigns.
- Scale performing campaigns.
Performance Monitoring
- Monitor Spend
- Monitor Reach
- Monitor Impressions
- Monitor CPM
- Monitor CTR
- Monitor CPL
- Monitor Lead Quality
- Monitor Qualified Lead Rate
- Monitor Demo Booked Lead Rate
- Monitor Converted Lead Rate
- Monitor Creative Performance
- Monitor Campaign Performance
- Monitor Cost per Qualified Lead
- Monitor Cost per Demo Booked Lead
- Monitor Cost per Demo Attended Lead
- Monitor Cost per Converted Lead Rate
Lead Collection
- Receive enquiry.
- Capture marketing source.
- Capture campaign.
- Capture ad set.
- Capture creative.
- Capture enquiry date.
- Automatic Creation of Lead.

Output
New Lead Record

Next Stage
Lead Creation

Completion Criteria
Lead successfully created inside El Score OS.

### Stage 2 – Lead Creation
Purpose
Register the enquiry inside the system and assign ownership.

Primary Owner
System

Activities
- Generate unique Lead ID.
- Check duplicate records.
- Store Parent information.
- Store Student information.
- Store Marketing information.
- Assign Sales Executive.
- Record creation timestamp.

Input
- New Lead Record created by Marketing.
Output
- Lead appears in Sales Queue.

Next Stage
Sales Qualification

Completion Criteria
Lead assigned successfully.

### Stage 3 – Sales Qualification
Purpose
Determine whether the enquiry is suitable for El Score Academy.

Primary Owner
Sales Executive

Qualification Rule
A Qualified Lead is a lead who is looking for online tuition offered by El Score Academy.

Activities
- First contact.
- Understand student requirement.
- Confirm online learning interest.
- Identify Grade.
- Identify Subjects.
- Explain El Score.
- Identify academic requirement.
- Update Lead Status.
- Record conversation notes.

Possible Outcomes
- Qualified
- Non-Qualified
- Nurture
- Junk
Only Qualified Leads continue.

Output
Qualified Lead

Next Stage
Demo Scheduling

Completion Criteria
Lead qualification completed.

### Stage 4 – Demo Scheduling
Purpose
Schedule the academic demo according to parent convenience.

Primary Owner
Sales Executive

Parallel Owner
Demo Executive

Sales Activities
- Discuss available timings with parent.
- Collect preferred date.
- Collect preferred time.
- Confirm subject(s).
- Book demo request.

Demo Activities
- Allocate suitable tutor.
- Prepare demo schedule.
- Generate meeting link.
- Share tutor details.
- Share meeting details with Sales.

Sales Final Activities
- Share meeting link with parent.
- Share tutor details.
- Confirm attendance.
- Record scheduled demo.

Output
Demo Successfully Scheduled

Next Stage
Demo Conducted

Completion Criteria
- Parent confirms attendance.
- Tutor is assigned.
- Meeting details are shared.
### Stage 5 – Demo Conducted
Purpose
Assess student academically and recommend the most suitable learning plan.

Primary Owner
Demo Executive

Participants
- Student
- Parent (if required)
- Assigned Tutor
- Demo Coordinator

Activities
- Conduct demo.
- Evaluate student level.
- Identify strengths.
- Identify weaknesses.
- Estimate learning duration.
- Estimate weekly classes.
- Identify preferred class timings.
- Recommend tutor.
- Prepare subject roadmap.
- Submit recommendation.

Demo Completion Rule
A demo is considered completed only when:
- Tutor attended.
- Student attended.
- Demo Coordinator attended.
- Roadmap submitted.
- Recommendation submitted.

Possible Outcomes
- Interested
- Not Interested
- Demo Rescheduled
- Demo Not Conducted
Multiple demos are permitted.
Different subjects may require different demos.

Output
- Demo Report (if completed), or
- Demo Status Updated

Next Stage
Sales Follow-up

Completion Criteria
Demo Report submitted.

### Stage 6 – Sales Follow-up
Purpose
Convert interested prospects into admissions.

Primary Owner
Sales Executive

Activities
- Review roadmap.
- Explain roadmap to parent.
- Explain package.
- Handle objections.
- Follow-up.
- Confirm admission.

Possible Outcomes
- Interested
- Nurture
- Lost

Lost Lead Rule
A lead is considered Lost when:
- Parent declines admission.
- Parent chooses another academy.
- Budget issue remains unresolved after the nurture process.
- No response after continuous follow-up for approximately two months.

Output
Admission Decision

Next Stage
Payment

Completion Criteria
Admission confirmed.

### Stage 7 – Payment
Purpose
Record admission payment and prepare student for onboarding.

Primary Owner
Sales Executive

Visibility
Finance Executive
Academic Department

Activities
- Confirm package.
- Confirm payment amount.
- Receive payment.
- Record payment.
- Record instalment (if applicable).
- Update payment status.

Business Rules
- One student has one package.
- Initial payment may be split into instalments.
- One-week trial payment is permitted if approved.
- Student may begin classes before completing full monthly payment.

Possible Outcomes
- Paid
- Instalment
- Pending

Parallel Ownership
Sales + Academic
Sales continues payment follow-up while Academic prepares onboarding.

Output
Payment Status Updated

Next Stage
Academic Handover

Completion Criteria
Student admission confirmed and payment status recorded.
### Stage 8 – Academic Handover
Purpose
Transfer complete admission information to the Academic Department so onboarding can begin without missing information.

Primary Owners
Sales Executive
Academic Executive

Supporting Owner
Demo Executive

Demo Executive Responsibilities
Provide the following information to Sales after demo completion:
- Subject-wise roadmap
- Strengths
- Weaknesses
- Preferred class timings
- Recommended tutor
- Expected study duration
- Expected weekly class count

Sales Responsibilities
Verify admission details and transfer the complete information to the Academic Department through the designated Academic WhatsApp Group.
Mandatory information includes:
- Student Name
- Parent Name
- Contact Number
- Grade
- Subjects
- Package
- Preferred class timings
- Strengths
- Weaknesses
- Subject roadmap
- Recommended tutor
- Payment Status

Academic Responsibilities
- Receive student information from the Academic WhatsApp Group.
- Begin onboarding process.
- Coordinate with tutor and mentor.
- Prepare timetable.
- Contact parent if additional academic information is required.
Academic does not reject the handover. If any information is missing, the mentor or academic team collects the remaining details directly from the tutor or through internal coordination.

Output
Student successfully handed over to Academic Operations.

Completion Criteria
Required admission information is shared in the designated Academic WhatsApp Group and Academic begins onboarding.
Revenue Engine Completed.

## 4. Parallel Ownership

## 5. Stage Transition Rules

## 6. Business Exceptions
Revenue Engine supports one parent with multiple student admissions under a single sales opportunity.
- Each student is treated as an independent admission.
- Multiple demos are allowed.
- Different subjects may have separate demos.
- One lead has only one Sales Executive.
- Students may begin classes before completing the initial monthly payment.
- Revenue Engine may be reopened whenever Sales intervention is required after Academic Handover.