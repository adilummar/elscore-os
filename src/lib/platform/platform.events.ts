/**
 * Platform Event Codes representing all major system mutations
 * across every Organization OS module.
 */
export const PlatformEvents = {
  // Authentication & Security Events
  LOGIN_SUCCESS:    'Login Success',
  LOGIN_FAILED:     'Login Failed',
  LOGOUT:           'Logout',
  PASSWORD_RESET:   'Password Reset',
  IDENTITY_BOUND:   'Identity Bound',

  // Employee Management (Sprint 1)
  EMPLOYEE_CREATED: 'Employee Created',
  EMPLOYEE_UPDATED: 'Employee Updated',
  EMPLOYEE_ARCHIVED: 'Employee Archived',
  EMPLOYEE_RESTORED: 'Employee Restored',

  // Organization Structure (Sprint 2)
  DEPARTMENT_CREATED: 'Department Created',
  DEPARTMENT_UPDATED: 'Department Updated',
  DESIGNATION_CREATED: 'Designation Created',
  DESIGNATION_UPDATED: 'Designation Updated',

  // Access Control (Sprint 3)
  ROLE_CREATED: 'Role Created',
  ROLE_UPDATED: 'Role Updated',
  ROLE_ASSIGNED: 'Role Assigned',
  ROLE_REVOKED: 'Role Revoked',
  PERMISSIONS_UPDATED: 'Permissions Matrix Updated',
  PERMISSION_CREATED: 'Permission Created',
  PERMISSION_UPDATED: 'Permission Updated',

  // Workforce/Hierarchy Management
  HIERARCHY_CHANGED: 'Reporting Relationship Changed',
  ASSIGNMENT_CHANGED: 'Employment Assignment Changed',
  SCHEDULE_CREATED: 'Working Schedule Created',
  SCHEDULE_UPDATED: 'Working Schedule Updated',
  SCHEDULE_ASSIGNED: 'Schedule Assigned',
  POLICY_ASSIGNED: 'Policy Assigned',
  ATTENDANCE_CHECKED_IN: 'Attendance Check-In',
  ATTENDANCE_CHECKED_OUT: 'Attendance Check-Out',

  // Daily Operations (Sprint 5)
  TASK_TYPE_CREATED: 'Task Type Created',
  TASK_TYPE_UPDATED: 'Task Type Updated',
  TASK_TYPE_ARCHIVED: 'Task Type Archived',
  TASK_CREATED: 'Task Created',
  TASK_UPDATED: 'Task Updated',
  TASK_ASSIGNED: 'Task Assigned',
  TASK_STATUS_CHANGED: 'Task Status Changed',
  TASK_COMPLETED: 'Task Completed',
  TASK_VERIFIED: 'Task Verified',
  TEMPORARY_ACTING_ASSIGNMENT_UPDATED: 'Temporary Acting Assignment Updated',
  TEMPORARY_ACTING_ASSIGNMENT_EXPIRED: 'Temporary Acting Assignment Expired',

  // Operational Workflow Engine (Sprint 8)
  OPERATIONAL_ASSIGNMENT_CREATED: 'Operational Assignment Created',
  OPERATIONAL_ASSIGNMENT_STATUS_CHANGED: 'Operational Assignment Status Changed',
  OPERATIONAL_OWNERSHIP_TRANSFERRED: 'Operational Ownership Transferred',
  OPERATIONAL_APPROVAL_SUBMITTED: 'Operational Approval Submitted',
  OPERATIONAL_APPROVAL_ACTION: 'Operational Approval Action',
  OPERATIONAL_ESCALATION_TRIGGERED: 'Operational Escalation Triggered',
} as const

export type PlatformEventName = typeof PlatformEvents[keyof typeof PlatformEvents]
