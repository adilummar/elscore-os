El Score OS v1.0 Organization OS Phase 2 -- Database & Entity Design
Version: 1.0 Status: Approved Module: Organization OS

1.  Purpose The Database & Entity Design defines the structural
    foundation of Organization OS. It establishes: Core Entities
    Relationships Data Ownership History Management Master Data Rules
    Transaction Data Rules This document serves as the blueprint for
    database design, repositories, services, validation, and user
    interface development.

2.  Entity Categories Organization OS consists of four entity
    categories: Master Entities Static organizational data. Employee
    User Account Department Designation Role Permission Attendance
    Policy Working Schedule Task Type

Transaction Entities Operational records created during daily business
activities. Employment Assignment Attendance Availability Task
Notification

Junction Entities Many-to-Many relationship tables. Employee Role Role
Permission Temporary Acting Assignment

History Entity Centralized audit history. History

3.  Master Entities Employee Stores permanent employee identity.
    Relationship One User Account One Active Employment Assignment Many
    Roles Many Attendance Records Many Availability Records Many Tasks
    Many History Records

User Account Stores authentication information. Relationship One User
Account belongs to one Employee. Responsible for: Login Authentication
Password Account Status Future MFA Login History

Department Represents organizational departments. Departments Sales
Academic HR Finance Marketing Operations Department Structure Flat
Organization Structure No parent-child departments. Departments are:
Editable by authorized personnel Active / Inactive Never deleted Fully
tracked in History

Designation Represents employee positions. Examples CEO Operations
Manager HR Head HR Manager Sales Manager Sales Counselor Academic Head
Demo Head Demo Coordinator Academic Mentor Tutor Marketing Executive
Finance Executive Designations Editable Active / Inactive Never deleted
History maintained

Role Defines responsibilities. Employees may have multiple roles.
Examples Sales Counselor Demo Coordinator Academic Mentor Roles Editable
Active / Inactive Never deleted History maintained

Permission Defines system capabilities. Examples Create Lead Edit Lead
Delete Lead Export Lead Manage Employees Approve Payments Schedule Demo
Permissions Assigned to Roles Stable Active / Inactive Never deleted

Attendance Policy Defines attendance requirements. Example Required
Optional Not Required History maintained.

Working Schedule Stores employee working schedules. Working schedules
are assigned individually. There is no department-wide default schedule.
Schedule changes create new historical records.

Task Type Defines reusable task categories. Task Types belong to
Departments. Examples Sales Follow-up Lead Verification Demo Booking
Academic Academic Roadmap Tutor Review Student Assessment HR Interview
Probation Review Finance Payment Verification Marketing Poster Design
Campaign Launch Operations Daily Review

4.  Transaction Entities Employment Assignment Represents the employee's
    current organizational assignment. Each employee has exactly one
    active Employment Assignment. Contains Department Designation
    Reporting Manager Working Schedule Attendance Policy Employment
    Status Effective Date Every organizational change creates a new
    Employment Assignment. Previous assignments remain historical.
    Temporary Acting Assignments do not create new Employment
    Assignments.

Attendance Stores daily attendance, including morning login check-ins inputs and evening logout check-outs reports.
    Fields stored:
    - `today_priority`: Text (mandatory top priority entered at check-in)
    - `planned_tasks`: JSON / Text (planned tasks entered at check-in)
    - `meetings_demos`: JSON / Text (meetings and demos entered at check-in)
    - `classes_schedule`: JSON / Text (classes entered at check-in)
    - `checkin_notes`: Text (optional quick notes entered at check-in)
    - `completed_tasks`: JSON / Text (completed tasks entered at check-out)
    - `pending_tasks`: JSON / Text (pending tasks entered at check-out)
    - `priority_completed_status`: Text enum ('Completed', 'Partially Completed', 'Not Completed')
    - `blocker_reason`: Text (mandatory blocker explanation if priority_completed_status is not 'Completed')
    - `eod_summary`: Text (mandatory end-of-day summary log)
    - `actual_time_spent`: JSON / Text (actual time spent on major tasks today)

    Workflow Check In (Daily Login Workflow) ↓ Break ↓ Resume ↓ Check Out (Daily Logout Workflow). Attendance is transactional. Attendance records are never overwritten. Corrections generate adjustment history.

Availability Stores work availability. Supports Recurring Availability
and Calendar Exceptions. Calendar Exceptions override recurring
schedules. Used primarily by Tutors Academic Mentors Demo Coordinators

Task Centralized work management. Supports Department Tasks Module Tasks
Employee Tasks Group Tasks Every standard task has exactly one owner.
Group Tasks consist of Parent Task ↓ Multiple Child Tasks ↓ One Owner
per Child Task.

Notification Future centralized notification engine. Supports Task
Notifications Assignment Notifications Approval Notifications Attendance
Notifications System Notifications

5.  Junction Entities Employee Role Relationship Employee ↔ Role
    Supports multiple roles per employee. Maintains assignment history.

Role Permission Relationship Role ↔ Permission Permissions are inherited
through Roles.

Temporary Acting Assignment Supports temporary responsibility
delegation. Contains Employee Acting Role Start Date End Date
Automatically expires. Does not modify Employment Assignment.

6.  History Entity Single centralized History entity. Tracks changes for
    Employee Department Designation Role Permission Employment
    Assignment Reporting Manager Working Schedule Attendance Policy Task
    Task Assignment Every record stores Record Type Record ID Previous
    Value New Value Changed By Changed On Reason History is immutable.

7.  Relationship Summary Employee ↓ One User Account ↓ One Active
    Employment Assignment ↓ Many Roles ↓ Many Attendance Records ↓ Many
    Availability Records ↓ Many Tasks ↓ Many History Records Department
    ↓ Many Employees Designation ↓ Many Employees Role ↔ Many Employees
    Permission ↔ Many Roles Reporting Manager ↓ Many Employees Task ↓
    One Owner Group Task ↓ Many Child Tasks ↓ One Owner per Child Task

8.  Data Management Rules Master Data Active Inactive Archived Never
    deleted. Transaction Data Never physically deleted. Historical
    integrity must always be maintained.

9.  History Rules The system maintains complete history for Employment
    Assignment Reporting Structure Department Changes Designation
    Changes Role Assignments Permission Assignments Working Schedule
    Attendance Policy Task Assignment Employee Status History is
    read-only after creation.

10. Core Architecture Rules Employee Profile and User Account are
    separate entities. Every employee has exactly one active Employment
    Assignment. Employees may have multiple roles. Roles define
    responsibilities. Permissions define access. Departments follow a
    flat organizational structure. Working Schedules are assigned
    individually. Attendance Policies are assigned individually.
    Availability is independent from Attendance. Every standard task has
    one owner. Group Tasks are divided into child tasks with individual
    owners. Temporary Acting Assignments never modify Employment
    Assignments. Master data is archived, never deleted. All
    organizational changes are recorded in the centralized History
    entity.
