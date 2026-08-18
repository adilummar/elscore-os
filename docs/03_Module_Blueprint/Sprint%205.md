Sprint 5 -- Daily Operations & Task Management Sprint Status: Design
Phase Priority: Critical Dependencies: Sprint 1 -- Sprint 4

1.  Purpose The Daily Operations & Task Management module is the
    execution engine of El Score OS. It manages daily planning, task
    assignment, task execution, work tracking, employee productivity,
    operational visibility, and daily summaries across every department.
    This module connects Attendance, Availability, Revenue, Academic,
    Finance, HR, Marketing, and Operations into one unified operational
    workflow.

2.  Scope This sprint includes: Task Type Task Temporary Acting
    Assignment Daily Operations

3.  Users

4.  Business Process Employee Login │ ▼ Check In │ ▼ View Today's Tasks
    │ ▼ Create Daily Plan │ ▼ Execute Tasks │ ▼ Update Progress │ ▼
    Complete / Hold / Cancel │ ▼ Daily Summary │ ▼ Check Out

5.  Module Structure Daily Operations │ ├── Task Type ├── Task ├──
    Temporary Acting Assignment └── Daily Operations

6.  Screens Daily Operations Dashboard Purpose Single operational
    dashboard for today's work. Widgets Check In Status Attendance
    Status Availability Status Today's Tasks High Priority Tasks Pending
    Tasks Overdue Tasks Team Progress Department Progress

My Tasks Functions View Tasks Update Status Start Task Complete Task Put
On Hold Add Remarks Attach Files

Team Tasks Manager View Functions Assign Task Reassign Task Review
Progress Verify Completion View Team Workload

Task Details Sections Basic Information Assignment Timeline Activity Log
Attachments Checklist Comments History

Daily Summary Purpose Capture end-of-day operational summary.

7.  Database Tables Task Type Task Temporary Acting Assignment Daily
    Operations is not a separate table. It is generated from: Attendance
    Availability Tasks Current Status

8.  Workflow
    Daily Login Workflow (during Check In):
    Login
    ↓
    Check In Dialog Opens
    ↓
    Submit Mandatory Input Data Checklist:
    - Today's Top Priority (mandatory text field)
    - Planned Tasks (list of targeted achievements)
    - Meetings / Demos (timings & links)
    - Classes (applicable student coaching sessions)
    - Quick Notes (optional personal remarks or issues)
    ↓
    Success Toast & Checked In state active
    ↓
    Today's Dashboard renders customized layout

    Daily Logout Workflow (during Check Out):
    Click Check Out
    ↓
    Check Out Dialog Opens
    ↓
    Submit Logs Report Details:
    - Completed Tasks (list of completed items today)
    - Pending Tasks (remaining/unfinished tasks list)
    - Was Today's Top Priority Completed? (Selection: Completed, Partially Completed, Not Completed)
    - Mandatory Blocker Reason (mandatory text field required if Priority was 'Partially Completed' or 'Not Completed')
    - End-of-Day Summary (general operational log)
    - Actual Time Spent (actual time spent on major tasks, where applicable)
    ↓
    Success Toast & Checked Out state active
    ↓
    Logout complete

9.  CRUD Task Type Create Read Update Activate Inactivate Never Delete

Task Create Read Update Complete Verify Close Cancel Never Delete

Temporary Acting Assignment Create Read Update Expire

10. Validation Task Owner Required Due Date Required Priority Required
    Department Required Task Type Unique Name Temporary Acting
    Assignment Start Date End Date Valid Employee Valid Role

11. Business Rules Every normal task has exactly one owner. Group work
    is managed using parent and child tasks. Every child task has one
    owner. Tasks belong to one department. Tasks may belong to one
    business module (Sales, Academic, Finance, etc.). Completed tasks
    requiring verification remain pending until verified. Temporary
    Acting Assignments automatically expire on the configured date.
    Daily Summary is mandatory before check out if unfinished
    high-priority tasks exist. Managers may reassign tasks. Closed tasks
    become read-only.

12. Task Status Draft (Manager Only) Pending In Progress On Hold
    Completed Verified Closed Cancelled

13. Priority Low Medium High Critical

14. Availability Status Real-time operational status. Available Busy In
    Class In Demo In Meeting On Break Offline Away Automatically updated
    by Attendance and other modules.

15. Daily Operations
    - Morning (Daily Login): Employee records Today's Top Priority (mandatory), Planned Tasks, Meetings / Demos, Classes, and Quick Notes.
    - Afternoon: System tracks task execution, status updates, and timeline log events automatically.
    - Evening (Daily Logout): Employee records Completed Tasks, Pending Tasks, Was Today's Top Priority Completed, Mandatory Blocker Reason (if not completed), End-of-Day Summary, and Actual Time Spent.

16. Automations Task Created Notify Owner Add Timeline Entry Task
    Completed Notify Manager Await Verification (if required) Temporary
    Acting Assignment Activate Automatically Expire Automatically Daily
    Operations Generate Today's Summary Calculate Completion % Update
    Dashboard KPIs

17. Notifications Employee Task Assigned Task Due Task Overdue Task
    Verified Manager Task Completed Verification Required High Priority
    Delay CEO / Operations Critical Overdue Tasks Department Backlogs
    Escalated Tasks

18. Reports Daily Productivity Department Productivity Employee
    Productivity Task Completion Overdue Tasks Verification Pending
    Acting Assignment Report

19. Dashboard
    CEO Dashboard:
    - View organization-wide workload status and department-by-department open and critical tasks.
    - View overall team productivity metric logs and operational performance trends.
    - View live operations progress dashboards.

    HR Dashboard:
    - View real-time active workforce status (Checked In, On Break, Offline).
    - View daily check-in login inputs and checkout logs reports.
    - View active Temporary Acting Assignments reports.

    Manager Dashboard:
    - View team tasks status distribution, pending verification queue, and department bottlenecks.
    - View workload distribution metrics across team members.
    - View department critical and overdue tasks.

    Employee Dashboard:
    - View today's checklist (Today's Top Priority, Planned Tasks, Meetings / Demos, Classes, Quick Notes).
    - View today's progress timelines and pending/assigned tasks card list.

20. Search & Filters Search Task Number Task Title Employee Department
    Filters Status Priority Owner Department Due Date Module Sort Due
    Date Priority Created Date

21. Quick Actions Employee Start Task Pause Task Complete Task Add
    Comment Upload Attachment Manager Assign Task Reassign Task Verify
    Task Escalate Task Change Priority CEO View Department Open Employee
    Open Critical Tasks View Live Operations

22. Permissions Examples Task.Create Task.Assign Task.Update Task.Verify
    Task.Close Task.Cancel Task.Export Task.ViewDepartment
    Task.ViewOrganization DailyOperations.View

23. Mobile Behaviour One-tap task status updates Swipe to start/complete
    tasks Mobile daily summary Push notifications Offline draft support
    (future)

24. Edge Cases Employee on leave with assigned tasks Manager reassigned
    during active tasks Acting manager while original manager is absent
    Overdue critical task Duplicate task assignment Task transferred
    between departments Employee checks out with pending critical tasks
    Verification rejected (returns task to In Progress)

25. Future Integrations Revenue Engine Academic Engine Finance Engine
    Marketing Engine HR Engine Notification Engine Analytics AI
    Productivity Insights KPI Scorecard
