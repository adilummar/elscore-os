Sprint 7 -- Integration, Standards & Acceptance Version: 1.0 Status:
Final Architecture Dependencies: Sprint 1--6 Completed

1.  Purpose Sprint 7 finalizes the Organization OS architecture by
    integrating all previous sprints into one implementation contract.
    It defines: Module integration Data flow Dependency mapping
    Repository mapping Service mapping UI mapping Permission
    architecture Dashboard architecture Navigation Testing Acceptance
    Criteria This document becomes the single implementation reference
    for Organization OS.

2.  Sprint Integration Organization OS

Sprint 1 Employee & Employment Management │ ▼ Sprint 2 Organization
Structure │ ▼ Sprint 3 Access Control │ ▼ Sprint 4 Workforce Management
│ ▼ Sprint 5 Daily Operations │ ▼ Sprint 6 Platform Services Every
sprint depends only on previous completed sprints.

3.  Module Dependency Map Employee │ User Account │ Employment
    Assignment │ Reporting Relationship │ Department │ Designation │
    Role │ Permission │ Working Schedule │ Attendance Policy │
    Attendance │ Availability │ Task │ Notification │ History

4.  Cross-Module Workflow Employee Creation Create Employee │ Create
    User Account │ Create Employment Assignment │ Assign Reporting
    Manager │ Assign Role(s) │ Calculate Permissions │ Assign Working
    Schedule │ Assign Attendance Policy │ Create Dashboard │ Generate
    Notification │ Write History

Daily Login Login │ Authentication │ Permission Calculation │ Dashboard
Generation │ Attendance Check │ Availability Status │ Daily Operations │
Today's Tasks

Daily Logout Pending Tasks │ Daily Summary │ Check Out │ Attendance
Update │ History

5.  Repository Architecture Every repository owns one table only. Rule
    25 remains mandatory.

6.  Service Layer Architecture Each business module owns one service.
    Services may orchestrate multiple repositories. Repositories never
    call each other.

7.  Server Action Architecture Every Server Action must follow this
    sequence: verifyAuth()

↓

Validate (Zod)

↓

Service

↓

revalidatePath()

↓

Return Result No business logic inside Server Actions.

8.  Permission Architecture Access is calculated using: Employee

↓

Role(s)

↓

Permissions

↓

Permission Scope

↓

Menus

↓

Dashboard

↓

Actions

↓

Data Visibility Permissions are never assigned directly to employees.

9.  Data Visibility Model Four visibility scopes: Own

↓

Team

↓

Department

↓

Organization Example Sales Counselor Own Leads Sales Manager Team Leads
Academic Head Academic Department CEO Entire Organization

10. Dashboard Architecture Every employee receives one primary
    dashboard. CEO Organization Dashboard Operations Manager Operations
    Dashboard HR HR Dashboard Sales Manager Sales Dashboard Sales
    Counselor Sales Execution Dashboard Academic Head Academic Dashboard
    Academic Mentor Mentor Dashboard Demo Coordinator Demo Dashboard
    Tutor Tutor Dashboard Finance Finance Dashboard Marketing Marketing
    Dashboard Employees cannot customize dashboard layouts.

11. Navigation Architecture Menus are generated dynamically. Hidden if
    permission absent. Routes remain protected. APIs remain protected.
    Navigation is entirely permission-driven.

12. Daily Operations Integration Every login opens the employee's
    operational dashboard. Dashboard includes: Attendance Status
    Availability Status Today's Tasks Pending Tasks High Priority Work
    Notifications Daily Summary Managers additionally see: Team Progress
    Pending Work Overdue Tasks Live Workforce CEO additionally sees:
    Organization Health Department Performance Productivity Critical
    Issues

13. Platform Services Integration Every module automatically sends
    events to Platform Services. Examples Lead Created ↓ Notification ↓
    History Task Completed ↓ Notification ↓ History Attendance Corrected
    ↓ History Platform Services remain independent from business
    modules.

14. UI Standards Every module must follow identical UI principles.
    Required Components DataTable Drawer Modal ConfirmDialog Alert Card
    Button Input Never duplicate components. Extend existing components
    only.

15. Development Standards Implementation order: Database

↓

Repository

↓

Validation

↓

Service

↓

Server Action

↓

UI

↓

Testing

↓

Git Push

↓

Documentation Update No shortcuts.

16. Testing Standards Every module must pass: Functional All CRUD Every
    Button Every Form Every Filter Every Search Every Export Every
    Workflow

Security Authentication Authorization Permission Scope Route Protection
Server Action Protection

Database No orphan records No duplicate records Correct history Correct
notifications

UI Desktop Tablet Mobile

Performance Loading States Empty States Error States

Code TypeScript npx tsc --noEmit Must pass.

Production Build npm run build Must pass.

17. Definition of Done Organization OS is complete only when: All six
    sprints are implemented. Every CRUD operation works. All permissions
    function correctly. Dashboards render correctly. Navigation follows
    permissions. Notifications are generated automatically. History is
    recorded automatically. Daily Operations functions correctly.
    Attendance and Availability work together. No dead buttons. No
    placeholder actions. No mocked data. No runtime errors. No console
    errors. Zero TypeScript errors. Production build passes. Mobile
    responsive. QA checklist passed. Documentation updated. Git
    repository updated.

18. Git Release Checklist Before every release: Update CHANGELOG Update
    CURRENT_PROGRESS Update CURRENT_TASK Update KNOWN_ISSUES Update
    ROADMAP Commit changes Push to GitHub Verify build Tag release (for
    milestone releases)

19. Future Module Integration Organization OS becomes the dependency
    for: Revenue Engine Academic Engine Student Engine Finance Engine
    Marketing Engine Communication Engine Analytics AI Assistant Mobile
    Application No future module may bypass Organization OS.
