export type UserRole =
  | 'CEO'
  | 'Sales Manager'
  | 'Counsellor'
  | 'Academic Head'
  | 'Finance'
  | 'HR'
  | 'Operator'
  | 'Executive Director'

export type WidgetState = 'loading' | 'success' | 'empty' | 'error'

export interface WorkItem {
  id: string
  title: string
  subtitle: string
  type: 'task' | 'followup' | 'demo' | 'action'
  priority: 'high' | 'medium' | 'low'
  dueTime: string
  permissionRequired?: string
}

export interface QuickActionItem {
  label: string
  href: string
  variant: 'primary' | 'secondary' | 'outline' | 'danger'
  permissionRequired?: string
}

export interface KpiCardData {
  label: string
  value: string
  change: string
  isPositive: boolean
  description: string
  permissionRequired?: string
}

export interface ActivityItem {
  id: string
  user: string
  action: string
  target: string
  time: string
  role: string
  permissionRequired?: string
}

export interface ScheduleItem {
  id: string
  title: string
  subtitle: string
  time: string
  duration: string
  status: 'upcoming' | 'ongoing' | 'completed'
  permissionRequired?: string
}

export interface QuickLinkItem {
  label: string
  href: string
  module: string
  permissionRequired?: string
}

