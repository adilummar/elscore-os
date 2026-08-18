Revenue Engine Database Design v1.0

Document Information

Database Design Principles

The Revenue Engine database shall follow these principles:

Every piece of information exists only once.

Every table has one responsibility.

No duplicate operational data.

Every record has a unique ID.

Every important action is logged.

Every relationship is clearly defined.

Every table supports future scalability.

Database Relationships

Parent

│

├── Marketing Lead Entries

├── Operational Lead

├── Students

│      │

│      ├── Demo(s)

│      ├── Admission

│      │      │

│      │      ├── Payment Items

│      │      └── Academic Module

│

Payment

│

└── Payment Items

Entity 1 — Parent

Purpose

Stores the primary customer responsible for communication, admission and payment.

Primary Key

Parent ID

Relationships

One Parent

↓

Many Students

↓

Many Marketing Lead Entries

↓

One Operational Lead

↓

Many Payments

Main Fields

Parent ID

Parent Name

Phone

WhatsApp

Email

Country

Preferred Language

Status

Business Rules

Parent information exists only once.

One Parent may have multiple Students.

Parent information is shared across all admissions.

Entity 2 — Marketing Lead Entry

Purpose

Store every marketing conversion independently for campaign reporting.

Primary Key

Marketing Lead ID

Relationships

Many Marketing Lead Entries

↓

One Parent

Main Fields

Marketing Lead ID

Parent ID

Source

Campaign

Ad Set

Creative

Platform

Date & Time

Cost (optional if tracked)

Marketing Status

Business Rules

Every marketing submission creates a new Marketing Lead Entry.

Existing Parents still receive new Marketing Lead Entries.

Existing Parents do not receive new Sales assignments automatically.

Entity 3 — Lead

Purpose

Represents the operational sales opportunity.

Primary Key

Lead ID

Relationships

One Parent

↓

One Sales Executive

↓

Many Students

Main Fields

Lead ID

Parent ID

Assigned Sales

Lead Status

Created Date

Last Activity

Qualification

Notes

Business Rules

One operational Lead per Parent.

One assigned Sales Executive.

Lead reassignment not allowed.

Entity 4 — Student

Purpose

Represents the learner.

Primary Key

Student ID

Relationships

One Parent

↓

Many Demo Records

↓

One Admission

↓

Academic Records

Main Fields

Student ID

Parent ID

Student Name

Grade

School

Gender

Date of Birth (optional)

Current Status

Business Rules

Every Student has a unique Student ID.

Student belongs to one Parent.

Student has one active Admission.

Entity 5 — Admission

This becomes the central table of the Revenue Engine.

Purpose

Stores the commercial agreement between El Score and the Student.

Primary Key

Admission ID

Created

Admission is created when the student is approved to start and handed over to the Academic Department.

Admission may exist before completion of the initial payment according to the approved payment policy.

Relationships

One Student

↓

Many Payment Items

↓

Many Demo Records

↓

Academic Handover

Main Fields

Admission ID

Student ID

Lead ID

Parent ID

Admission Date

Admission Status

Purchased Hours

Hourly Rate

Currency (AED / INR)

CEO Approved Offer

Discount

Final Amount

Payment Status

Academic Handover Status

Assigned Sales

Remarks

Business Rules

One Student has one Admission.

Admission continues throughout the student's learning period.

Admission can exist before payment completion.

Admission can be cancelled.

Sales cannot edit Admission after payment.

Academic may adjust purchased hours when operationally required.

Offers require CEO approval.

Admission Status

Pending

Active

Expired

Cancelled

Entity 6 — Demo

Purpose

Stores every Demo conducted.

Primary Key

Demo ID

Relationships

One Admission

↓

Many Demo Records

Main Fields

Demo ID

Demo Number

Admission ID (or Lead + Student until admission exists)

Student ID

Subject

Tutor

Demo Coordinator

Meeting Link

Scheduled Date

Scheduled Time

Attendance

Tutor Notes

Strengths

Weaknesses

Preferred Timing

Expected Weekly Classes

Expected Duration

Roadmap

Recommendation

Status

Remarks

Business Rules

Every Demo has its own Demo ID.

Multiple Demos allowed.

Different Subjects may have different Demos.

Entity 7 — Payment

Purpose

Stores financial transactions.

Primary Key

Payment ID

Relationships

One Payment

↓

Many Payment Items

Main Fields

Payment ID

Parent ID

Payment Date

Currency

Amount Received

Payment Method

Receipt Number

Payment Status

Remarks

Business Rules

One Payment may cover multiple Admissions.

Finance records one transaction.

Entity 8 — Payment Item

Purpose

Links Payments to Admissions.

Primary Key

Payment Item ID

Relationships

One Payment

↓

One Admission

Main Fields

Payment Item ID

Payment ID

Admission ID

Amount Applied

Business Rules

One Payment may be distributed across multiple Admissions.

Every Admission may receive multiple Payments.

Entity 9 — Employee

Purpose

Stores all employees.

Primary Key

Employee ID

Main Fields

Employee ID

Name

Department

Role(s)

Status

Business Rules

Employees may have multiple Roles.

Entity 10 — Task

Purpose

Stores operational work.

Primary Key

Task ID

Relationships

Department

↓

Employee

Main Fields

Task ID

Department

Assigned Employee

Related Entity

Due Date

Priority

Status

Business Rules

Tasks belong to Departments.

Departments assign Tasks to Employees.

Entity 11 — Activity Log

Purpose

Maintains complete audit history.

Primary Key

Activity Log ID

Main Fields

Log ID

Entity Name

Entity ID

Action

Old Value

New Value

Performed By

Date & Time

Business Rules

Every important Create, Update, Delete and Status Change is logged.

Edit history is never deleted.

Standard Fields (Every Table)

Every table shall include:

ID

Status

Created At

Created By

Updated At

Updated By

Remarks

Database Rules

Every entity has one responsibility.

Every record has one owner.

Duplicate operational data is not permitted.

Every relationship uses IDs, never names.

Parent is the customer entity.

Student is the academic entity.

Admission is the commercial entity.

Payment is the financial entity.

Demo is the evaluation entity.

Activity Log is the audit entity.

Business records shall never be permanently deleted. Records shall be archived or marked inactive unless permanent deletion is explicitly authorized by the System Administrator.

Database Identification Standards

Purpose

Define how records are uniquely identified inside the system while ensuring employees can easily locate records without confusion.

Internal IDs

Every entity shall maintain its own unique Primary ID.

Examples:

These IDs are used internally by the system to maintain relationships between tables.

Public IDs

Only the following IDs shall be visible during normal business operations:

Parent ID

Used before admission.

Departments:

Marketing

Sales

Example:

P000145

Student ID

Becomes the primary reference after admission.

Departments:

Academic

Finance

Mentor

Tutor

CEO

Operations

Sales (Read Only)

Example:

S000321

Hidden IDs

The following IDs are internal system identifiers and are not intended for daily communication between departments:

Admission ID

Demo ID

Payment ID

Payment Item ID

Activity Log ID

These IDs may appear only in reports, debugging, exports, or system administration.

Search Rule

Employees should never be required to remember internal IDs.

Every searchable record shall be accessible using one or more of:

Student ID

Parent ID

Student Name

Parent Name

Parent Phone Number

The system shall automatically retrieve all related information.

Relationship Rule

Every relationship between tables shall use internal IDs rather than names or phone numbers.

Example:

Student → Parent ID

Admission → Student ID

Payment Item → Admission ID

Demo → Student ID

Parent ID is the primary operational reference before admission. Student ID becomes the primary operational reference after admission.