Organization OS - Employee Business Process v1.0 1. Purpose Organization
OS is the core identity, organization, access control, workforce, and
work management system of El Score OS. Every employee, login, role,
permission, attendance, reporting relationship, task assignment,
dashboard, and module access is managed through Organization OS. All
future modules depend on this module.

2.  Organization Scope Organization OS manages: Employee Management
    Employment Records User Accounts Departments Designations Reporting
    Structure Roles Permissions Working Schedules Attendance Policies
    Attendance Availability Task Management Dashboard Access Data
    Visibility Navigation Access

3.  Employee Lifecycle Interview │ ▼ Selected │ ▼ Employee Profile
    Created │ ├── Employee Number Generated ├── User Account Created ├──
    Employment Record Created ├── Department Assigned ├── Designation
    Assigned ├── Reporting Manager Assigned ├── Working Schedule
    Assigned ├── Attendance Policy Assigned ├── Role(s) Assigned └──
    Permissions Applied │ ▼ Joining │ ▼ Probation │ ├── Confirmed └──
    Extended │ ▼ Active │ ├── Temporary Acting Assignment ├── Role
    Updates ├── Schedule Updates ├── Permission Updates ├── Manager
    Updates └── Employment Record Updates │ ▼ Resigned / Terminated │ ▼
    Archived Employees are never permanently deleted.

4.  Employee Creation Only the following roles may create employees: CEO
    HR Head HR Manager Employee creation automatically: Generates
    Employee Number Creates Employee Profile Creates User Account
    Creates Employment Record Assigns Department Assigns Designation
    Assigns Reporting Manager Assigns Working Schedule Assigns
    Attendance Policy Assigns Role(s) Applies Permissions Activates
    Login

5.  Employee Status Selected

Joining

Probation

Confirmed

Active

On Leave

Resigned

Terminated

Archived

6.  Employment Types Full Time

Part Time

Online Full Time

Online Part Time

Online Tutor

Freelancer

Contract Employment Type influences attendance, dashboards, scheduling,
and future HR processes.

7.  Organization Structure Departments Sales Academic HR Finance
    Marketing Operations Each employee belongs to one primary department
    through the Employment Record. Departments are: Editable by
    authorized personnel Never deleted Active / Inactive only All
    changes recorded in history

8.  Designations Examples CEO Operations Manager HR Head HR Manager
    Sales Manager Sales Counselor Academic Head Demo Head Demo
    Coordinator Academic Mentor Tutor Marketing Executive Finance
    Executive Designations: Are editable Never deleted Maintain complete
    history

9.  Employment Record Each employee has exactly one active Employment
    Record. The Employment Record defines: Department Designation
    Reporting Manager Working Schedule Attendance Policy Employment
    Status Effective Date Whenever any of these change, a new Employment
    Record is created. Previous records remain as historical records.
    Temporary responsibilities do not create new Employment Records.

10. Reporting Structure Every employee has one immediate Reporting
    Manager. Reporting Structure is used for: Approvals Task Assignment
    Dashboards Notifications Performance Reporting Organizational
    Hierarchy Reporting changes are fully tracked.

11. Role Management Employees may have multiple roles simultaneously.
    Example Academic Mentor

-   

Demo Coordinator Roles define responsibilities only. Roles do not
directly grant system access. Roles: Are editable Never deleted Active /
Inactive Maintain assignment history

12. Permission Management Permissions determine system access. Examples
    Create Lead Edit Lead Delete Lead Export Leads Assign Lead Schedule
    Demo Convert Admission Approve Payment Manage Employees Manage Roles
    Manage Attendance Roles are collections of permissions. Permissions
    are: Assigned to Roles Stable Version controlled Activated /
    Deactivated Never deleted

13. Temporary Acting Assignment Employees may temporarily perform
    another employee's responsibilities. Original Position │ Temporary
    Assignment │ Start Date │ End Date │ Automatic Expiry Temporary
    assignments do not modify: Employment Record Designation Department

14. Working Schedule Working schedules are configured individually.
    There are no department default schedules. Only authorized HR
    personnel may configure schedules. Working Schedule includes:
    Working Days Start Time End Time Break Duration Every schedule
    change creates a historical record.

15. Attendance Policy Attendance Policy determines attendance
    requirements. Example Full Time → Required

Online Full Time → Required

Part Time → Required

Online Part Time → Optional

Online Tutor → Not Required

Freelancer → Not Required

Contract → Configurable Every policy change maintains history.

16. Attendance & Daily Workflows
    Attendance Workflow:
    Check In (Daily Login Workflow)
    ↓
    Break
    ↓
    Resume
    ↓
    Check Out (Daily Logout Workflow)

    Daily Login Workflow (Mandatory during Check In):
    Employees must submit the following checklist before completing Check In:
    - Today's Top Priority (mandatory text input)
    - Planned Tasks (list of target achievements)
    - Meetings / Demos (scheduled timings and links)
    - Classes (scheduled coaching times, if applicable)
    - Quick Notes (optional personal notes or alerts)

    Daily Logout Workflow (Mandatory during Check Out):
    Employees must submit the following details before completing Check Out:
    - Completed Tasks (list of completed items today)
    - Pending Tasks (remaining/unfinished tasks)
    - Was Today's Top Priority Completed? (Selection: Completed, Partially Completed, Not Completed)
    - Mandatory Blocker Reason (required if Priority was 'Partially Completed' or 'Not Completed')
    - End-of-Day Summary (general operational log)
    - Actual Time Spent (actual time spent on major tasks, where applicable)

    Attendance is evaluated against the employee's assigned Working Schedule. Attendance records are transactional and never overwritten. Corrections generate adjustment records.

17. Availability Availability is independent from Attendance.
    Availability determines when work can be assigned. Supports:
    Recurring Availability Monday

6 PM - 9 PM Calendar Exceptions 25 July

Unavailable Calendar Exceptions always override recurring availability.
Used primarily for: Tutors Academic Mentors Demo Coordinators

18. Dashboard & Data Visibility
    Every employee receives a predefined dashboard. Dashboards are role-based. Not user customizable.
    Data Scope:
    Own Records → Team Records → Department Records → Organization Records
    Permissions determine accessible modules, menus, dashboards, and actions.

    Dashboards Operational Information:
    - CEO Dashboard: View organization-wide workload, department-by-department open and critical tasks, overall team productivity metric logs, and operational performance trends.
    - HR Dashboard: View real-time active workforce status (Checked In, On Break, Offline), daily logins and checkouts summary logs, and active Temporary Acting Assignments reports.
    - Manager Dashboard: View department open/critical tasks, team task list, pending tasks verification queue, and workload distributions across team members.
    - Employee Dashboard: View today's checklist (Top Priority, Planned Tasks, Meetings/Demos, Classes, Quick Notes), today's progress timelines, and pending work.

19. Task Ownership & Responsibility Purpose A centralized work
    management engine for every module. Task Lifecycle Task Created │ ▼
    Pending │ ▼ In Progress │ ├── On Hold ▼ Completed ▼ Verified ▼
    Closed Alternative Pending / In Progress

↓

Cancelled Tasks are never rejected. Managers reassign tasks when
necessary.

Task Assignment Every task contains: Task Number Task Type Task Title
Description Module Department Priority Assigned To Assigned By Assigned
Date Due Date Status Verification Required Completion Date Closed Date
Remarks

Task Types Every department maintains its own Task Types. Examples Sales
Follow-up Demo Booking Lead Verification Academic Academic Roadmap Tutor
Review Student Assessment Finance Payment Verification Refund Approval
HR Interview Probation Review Marketing Campaign Design Poster Design
Operations Daily Review Issue Resolution

Task Ownership Standard Tasks One Task One Owner Group Tasks One Parent
Task Multiple Child Tasks One Owner per Child Task This ensures clear
accountability.

Task Status Pending In Progress On Hold Completed Verified Closed
Cancelled

Priority Low Medium High Critical

Notifications Generated for: Task Assigned Task Reassigned Due Soon
Overdue Completed Verified Closed

Dashboard Integration Employee Today's Tasks Pending Overdue High
Priority Manager Team Workload Pending Tasks Overdue Tasks Completion
Rate CEO Organization Workload Department Performance Critical Tasks
Overall Productivity

20. Profile Ownership Employees may edit only: Phone Number Address All
    other information requires authorized HR personnel.

21. Employee Exit Process Resignation / Termination

↓

Approval

↓

Deactivate Login

↓

Archive Employee

↓

Access Revoked Historical records remain permanently available.

22. History Management History is maintained for: Employment Records
    Departments Designations Roles Permissions Reporting Managers
    Working Schedules Attendance Policies Employee Status Role
    Assignments Task Assignments History is never deleted.

23. Master Data Rules All master entities follow: Active

↓

Inactive

↓

Archived No master data is permanently deleted.

24. Core Business Rules Employees are never permanently deleted.
    Employee Profile and User Account are created together. Every
    employee has exactly one active Employment Record. Employees may
    hold multiple roles. Every employee has one immediate Reporting
    Manager. Temporary acting assignments are supported. Roles define
    responsibilities. Permissions define system access. Dashboard
    visibility is role-based. Data visibility is permission-scope based.
    Working Schedules are configured per employee. Attendance follows
    the assigned Attendance Policy. Availability is independent of
    Attendance. Employees may edit only their phone number and address.
    Tasks always have clear ownership. Group tasks are divided into
    child tasks with individual owners. All organizational changes
    maintain complete historical records. Master data is archived, never
    deleted.
