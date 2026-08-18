El Score OS v1.0

Data Standards

1. Purpose

The purpose of this document is to define common data rules that every module of El Score OS must follow.

This ensures:

Consistent data

Faster data entry

Better reports

Easier future development

No duplicate information

These standards apply to every module in El Score OS.

2. Database Standard

Database Type

Relational Database

Database

PostgreSQL

Platform

Supabase

3. ID Standard

Every major record has two IDs.

A. Internal ID

Automatically generated UUID.

Never visible to users.

Example

parent_id

student_id

lead_id

demo_id

admission_id

payment_id

employee_id

task_id

B. Business ID

Visible inside the software.

Examples

Business IDs

Auto generated

Never editable

Never reused

4. Naming Standard

Table Names

Use singular.

Examples

Parent

Student

Lead

Admission

Field Names

Use lowercase with underscore.

Correct

parent_name

student_name

payment_status

Wrong

ParentName

StudentName

PaymentStatus

5. Standard Fields

Every table should contain

ID

Business ID

Status

Created At

Created By

Updated At

Updated By

6. Date & Time Standard

Date Format

YYYY-MM-DD

Time Format

24 Hour

Store

UTC Time

Display

User Local Time

7. Input Standards

Every field must belong to one of these categories.

A. Free Text

Used for information that is unique.

Examples

Parent Name

Student Name

School Name

Parent Concern

Sales Remark

Sales Notes

Demo Remark

Tutor Notes

Academic Remark

Strength

Weakness

Roadmap

Address

Transaction Reference

Component

Text Box

Text Area

B. Fixed Dropdown

Users only select.

Cannot type.

Examples

Grade

Gender

Syllabus

Country

Currency

Communication Language

Lead Status

Demo Status

Admission Status

Payment Status

Academic Handover Status

Task Status

Component

Dropdown

C. Configurable Dropdown

CEO/Admin can add or edit.

Users only select.

Examples

Subjects

Lead Sources

Marketing Campaign Types

Payment Methods

Offer Types

Cancellation Reasons

Refund Reasons

Working Days

Holiday List

Component

Dropdown

D. Search Selection

Used when selecting existing records.

Examples

Parent

Student

Tutor

Employee

Lead

Admission

Demo

Component

Searchable Dropdown

E. Multiple Selection

Examples

Subjects

Working Days

Tutor Skills

Component

Multi Select Dropdown

F. Date & Time

Examples

Demo Date

Follow-up Date

Payment Date

Admission Date

Class Date

Component

Date Picker

Time Picker

G. Numbers

Examples

Hours

Hourly Rate

Discount

Amount Paid

Remaining Hours

Component

Number

Currency

H. System Generated

Users cannot edit.

Examples

IDs

Remaining Hours

Total Paid

Outstanding Balance

Created At

Updated At

Component

Read Only

8. Master Data

These should always come from dropdowns.

Never typed manually.

Grade

Subject

Syllabus

Country

Language

Currency

Employee Role

Lead Source

Payment Method

Lead Status

Demo Status

Admission Status

Payment Status

Academic Handover Status

Task Status

9. Relationship Standard

Use relationships instead of duplicate data.

Examples

Parent

↓

Student

↓

Admission

↓

Payment

Student

↓

Demo

Employee

↓

Task

10. Delete Rule

Never permanently delete important records.

Instead use

Active

Inactive

Archived

11. Activity Log

Every important action should be recorded.

Examples

Create

Edit

Status Change

Assignment

Payment

Admission

Demo

Academic Transfer

12. Search Standard

Every major module should support searching by

Business ID

Name

Phone Number

13. Performance Standard

Target

Screen Load under 2 seconds

Search under 1 second

Save under 3 seconds

14. Scalability Standard

Revenue Engine should support

10,00 Parents

10,00 Students

20,00 Leads

20,00 Admissions

50,00 Payments

2,000 Tutors

without changing the database structure.

15. File Storage

Files to support

PDF

JPG

PNG

DOCX

XLSX

Files stored in Supabase Storage.

Database stores only file references.

16. General Rules

Use dropdowns whenever the value is predefined.

Use free text only for unique information.

Select existing records using searchable dropdowns.

Auto-generated fields cannot be edited.

Calculated fields are read-only.

Every edit must be logged.

Every table follows the same naming standard.

Every table has a Business ID.

Every table has Created At and Updated At fields.

Do not store the same information in multiple tables unless there is a valid business reason.