Sprint 3 -- Access Control Sprint Status: Design Phase Priority:
Critical Dependencies: Sprint 1 -- Employee & Employment Management,
Sprint 2 -- Organization Masters

1.  Purpose The Access Control module manages authentication,
    authorization, role assignment, permission management, menu
    visibility, dashboard access, action-level permissions, and data
    visibility across El Score OS. It ensures every employee only sees
    and performs what they are authorized to access.

2.  Scope This sprint includes: Role Permission Employee Role Role
    Permission

3.  Users

4.  Business Process Create Permission │ ▼ Create Role │ ▼ Assign
    Permissions │ ▼ Assign Role(s) to Employee │ ▼ Access Calculated │ ▼
    Dashboard Generated │ ▼ Menu Generated │ ▼ Module Access Granted
    Whenever roles or permissions change: Update Role │ ▼ Recalculate
    Permissions │ ▼ Refresh User Access

5.  Module Structure Access Control │ ├── Role ├── Permission ├──
    Employee Role └── Role Permission

6.  Screens Role Management Purpose Manage business roles. Functions
    Create Role Edit Role Duplicate Role Activate Inactivate View
    Assigned Employees

Permission Management Purpose Manage system permissions. Functions View
Permissions Activate Inactivate Assign to Roles Permissions themselves
are predefined and should rarely be created manually.

Role Permission Matrix Purpose Assign permissions to roles. Functions
Grant Permission Remove Permission Copy Permissions Compare Roles

Employee Role Assignment Purpose Assign one or more roles to employees.
Functions Add Role Remove Role Set Primary Role View Assignment History

7.  Database Tables Role Permission Employee Role Role Permission

8.  Workflow Create Role Create Role │ Validate │ Save │ Assign
    Permissions │ History Created

Assign Role Select Employee │ Select Role(s) │ Validate │ Save │ Refresh
Access │ History Created

Update Permissions Open Role │ Modify Permissions │ Save │ Refresh All
Users With Role

9.  CRUD Role Create Read Update Activate Inactivate Never Delete

Permission Read Activate Inactivate Never Delete

Employee Role Assign View Update Remove

Role Permission Assign View Update Remove

10. Validation Role Name Required Unique Name

Permission System Generated Unique Code

Employee Role Employee Required Role Required Duplicate Assignment Not
Allowed

Role Permission Role Required Permission Required Duplicate Mapping Not
Allowed

11. Business Rules Employees may hold multiple roles. One role may
    contain many permissions. One permission may belong to many roles.
    Permissions are inherited through assigned roles. Every employee
    must have at least one active role. Permissions are never assigned
    directly to employees. Roles are never deleted. Permissions are
    never deleted. Changes immediately recalculate user access. Menu
    visibility is permission-based. Dashboard visibility is role-based.
    Data visibility is permission-scope based.

12. Permission Categories Employee Create View Update Archive Export

Lead Create View Update Delete Export Assign Convert

Demo Schedule Reschedule Cancel View

Academic Assign Tutor Submit Roadmap Review Student

Finance Verify Payment Approve Refund View Collections

HR Manage Employees Manage Attendance Manage Roles

Reports View Export Print

System Settings Audit Notifications

13. Dashboard Access Each role receives a predefined dashboard. Examples
    CEO Organization Dashboard Operations Manager Operations Dashboard
    Sales Manager Sales Dashboard Sales Counselor Sales Execution
    Dashboard Academic Head Academic Dashboard Finance Finance Dashboard
    HR HR Dashboard Employees cannot change dashboard layouts.

14. Data Visibility Every permission includes a scope. Scopes Own

↓

Team

↓

Department

↓

Organization Example Sales Counselor Own Leads Sales Manager Team Leads
Academic Head Academic Department CEO Entire Organization

15. Navigation Access Menus are generated dynamically. If user lacks
    permission: Menu hidden URL blocked API blocked No unauthorized
    access through direct URLs.

16. Quick Actions Role List Create Role Duplicate Compare Activate
    Inactivate Role Details Assign Permissions View Employees Clone Role
    Employee Profile Assign Role Remove Role View Role History

17. Reports Role Directory Permission Matrix Employee Role Report
    Permission Usage Report Users by Role Users by Permission

18. Dashboard CEO Roles Employees by Role Permission Overview Access
    Violations HR Role Assignments Pending Assignments Active Roles
    Managers Team Roles Team Access Employees My Roles My Permissions
    (Read Only)

19. Mobile Behaviour Role cards Permission matrix optimized for mobile
    Full-screen assignment drawers Responsive permission filters

20. Edge Cases Employee without role (blocked) Inactive role assigned to
    employee Permission removed while user is logged in Role renamed
    Duplicate role assignment Circular permission inheritance (not
    allowed) Employee with multiple roles granting the same permission
    (permission granted once) Primary role removed (system requires
    another primary role)

21. Future Integrations Revenue Engine Academic Engine Student Engine
    Finance Engine Marketing Engine Communication Engine Daily
    Operations Notification Engine Audit History Organization Analytics
