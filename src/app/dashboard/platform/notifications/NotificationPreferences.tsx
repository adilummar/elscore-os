'use client'

import * as React from 'react'
import {
  Bell,
  BellOff,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  ShieldAlert,
  GraduationCap,
  DollarSign,
  UserCheck,
  Calendar,
  Clock,
  ClipboardList,
  CheckCheck,
  Save,
  RotateCcw,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Switch } from '@/components/ui/Switch'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

type NotifCategory =
  | 'Employee'
  | 'Lead'
  | 'Demo'
  | 'Academic'
  | 'Sales'
  | 'Finance'
  | 'Attendance'
  | 'Task'
  | 'Approval'
  | 'System'
  | 'Security'

type PriorityLevel = 'Critical' | 'High' | 'Normal' | 'Low'

interface CategoryPreference {
  category: NotifCategory
  enabled: boolean
  minimumPriority: PriorityLevel
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const CATEGORY_ICONS: Record<NotifCategory, React.ElementType> = {
  Employee: UserCheck,
  Lead: ClipboardList,
  Demo: Calendar,
  Academic: GraduationCap,
  Sales: DollarSign,
  Finance: DollarSign,
  Attendance: Clock,
  Task: CheckCircle2,
  Approval: CheckCheck,
  System: Info,
  Security: ShieldAlert,
}

const CATEGORY_DESCRIPTIONS: Record<NotifCategory, string> = {
  Employee: 'HR events, profile updates, role assignments',
  Lead: 'New leads, status changes, follow-up reminders',
  Demo: 'Demo scheduling, tutor assignments, reschedules',
  Academic: 'Class updates, student progress, reports',
  Sales: 'Conversion events, pipeline movements',
  Finance: 'Payment reminders, invoice statuses',
  Attendance: 'Check-in alerts, attendance policy violations',
  Task: 'Task assignments, due date reminders, completions',
  Approval: 'Approval requests, decisions, escalations',
  System: 'Maintenance alerts, platform updates',
  Security: 'Login alerts, permission changes, security events',
}

const ALL_CATEGORIES: NotifCategory[] = [
  'Employee','Lead','Demo','Academic','Sales','Finance',
  'Attendance','Task','Approval','System','Security',
]

const PRIORITY_ORDER: PriorityLevel[] = ['Critical', 'High', 'Normal', 'Low']

const PRIORITY_VARIANT: Record<PriorityLevel, 'danger' | 'warning' | 'info' | 'neutral'> = {
  Critical: 'danger',
  High: 'warning',
  Normal: 'info',
  Low: 'neutral',
}

const DEFAULT_PREFERENCES: CategoryPreference[] = ALL_CATEGORIES.map((cat) => ({
  category: cat,
  enabled: cat !== 'System' && cat !== 'Security' ? true : cat === 'Security',
  minimumPriority: cat === 'Security' ? 'Critical' : cat === 'System' ? 'High' : 'Normal',
}))

// ─── LocalStorage key ─────────────────────────────────────────────────────────

const STORAGE_KEY = 'elscore_notification_preferences'

function loadPrefs(): CategoryPreference[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as CategoryPreference[]
  } catch {}
  return DEFAULT_PREFERENCES
}

function savePrefs(prefs: CategoryPreference[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  } catch {}
}

// ─── Component ────────────────────────────────────────────────────────────────

export function NotificationPreferences() {
  const toast = useToast()
  const [prefs, setPrefs] = React.useState<CategoryPreference[]>(DEFAULT_PREFERENCES)
  const [isDirty, setIsDirty] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)

  // Load saved prefs from localStorage on mount
  React.useEffect(() => {
    setPrefs(loadPrefs())
  }, [])

  const updatePref = (category: NotifCategory, patch: Partial<CategoryPreference>) => {
    setPrefs((prev) =>
      prev.map((p) => (p.category === category ? { ...p, ...patch } : p))
    )
    setIsDirty(true)
  }

  const handleEnableAll = () => {
    setPrefs((prev) => prev.map((p) => ({ ...p, enabled: true })))
    setIsDirty(true)
  }

  const handleDisableAll = () => {
    setPrefs((prev) => prev.map((p) => ({ ...p, enabled: false })))
    setIsDirty(true)
  }

  const handleReset = () => {
    setPrefs(DEFAULT_PREFERENCES)
    setIsDirty(true)
  }

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise((r) => setTimeout(r, 400)) // Simulate async save
    savePrefs(prefs)
    setIsDirty(false)
    setIsSaving(false)
    toast.success('Preferences saved', 'Your notification preferences have been updated.')
  }

  const enabledCount = prefs.filter((p) => p.enabled).length

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-text tracking-tight flex items-center gap-2">
            <Bell size={22} className="text-accent" />
            Notification Preferences
          </h1>
          <p className="text-sm text-text-muted">
            Control which notifications you receive and at what priority threshold.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="ghost" size="sm" onClick={handleReset} className="gap-1.5 text-text-muted">
            <RotateCcw size={13} />
            Reset defaults
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            isLoading={isSaving}
            disabled={!isDirty}
            className="gap-1.5"
          >
            <Save size={13} />
            Save preferences
          </Button>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="flex items-center gap-4 px-4 py-3 bg-surface-2 border border-border-color rounded-xl">
        <div className="flex items-center gap-2">
          <Bell size={16} className="text-accent" />
          <span className="text-sm font-semibold text-text">{enabledCount} of {ALL_CATEGORIES.length} categories enabled</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleEnableAll} className="gap-1.5">
            <Bell size={12} />
            Enable all
          </Button>
          <Button variant="outline" size="sm" onClick={handleDisableAll} className="gap-1.5">
            <BellOff size={12} />
            Disable all
          </Button>
        </div>
      </div>

      {/* Priority Legend */}
      <div className="flex flex-col gap-2">
        <p className="text-[10px] font-bold uppercase tracking-widest text-text-subtle">
          Priority levels
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          {PRIORITY_ORDER.map((p) => (
            <Badge key={p} variant={PRIORITY_VARIANT[p]}>
              {p}
            </Badge>
          ))}
          <span className="text-xs text-text-muted ml-1">
            — "Minimum priority" means you only receive at or above this level
          </span>
        </div>
      </div>

      {/* Category Cards */}
      <div className="flex flex-col gap-3">
        {prefs.map((pref) => {
          const Icon = CATEGORY_ICONS[pref.category]
          const desc = CATEGORY_DESCRIPTIONS[pref.category]
          return (
            <div
              key={pref.category}
              className={cn(
                'flex flex-col sm:flex-row sm:items-center gap-4 p-4 border rounded-xl transition-all',
                pref.enabled
                  ? 'bg-surface border-border-color'
                  : 'bg-surface-2 border-border-color/50 opacity-60'
              )}
            >
              {/* Icon + Info */}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div
                  className={cn(
                    'h-9 w-9 rounded-lg flex items-center justify-center shrink-0',
                    pref.enabled ? 'bg-accent/12 text-accent' : 'bg-surface-3 text-text-subtle'
                  )}
                >
                  <Icon size={17} />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-sm font-bold text-text">{pref.category}</span>
                  <span className="text-[11px] text-text-muted truncate">{desc}</span>
                </div>
              </div>

              {/* Priority Selector */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-subtle whitespace-nowrap">
                  Min priority
                </span>
                <select
                  className={cn(
                    'text-xs bg-surface border border-border-color rounded-lg px-2.5 py-1.5 text-text outline-none focus:ring-2 focus:ring-accent-ring transition-opacity',
                    !pref.enabled && 'pointer-events-none opacity-40'
                  )}
                  value={pref.minimumPriority}
                  disabled={!pref.enabled}
                  onChange={(e) =>
                    updatePref(pref.category, { minimumPriority: e.target.value as PriorityLevel })
                  }
                >
                  {PRIORITY_ORDER.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              {/* Toggle */}
              <Switch
                checked={pref.enabled}
                onChange={(e) => updatePref(pref.category, { enabled: (e.target as HTMLInputElement).checked })}
                label=""
                aria-label={`Toggle ${pref.category} notifications`}
              />
            </div>
          )
        })}
      </div>

      {/* Save Footer (sticky-style at bottom) */}
      {isDirty && (
        <div className="flex items-center justify-between px-4 py-3 bg-accent/8 border border-accent/20 rounded-xl animate-fade-in">
          <span className="text-xs text-accent font-semibold">You have unsaved changes.</span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleReset}>
              Discard
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isSaving}
              onClick={handleSave}
              className="gap-1.5"
            >
              <Save size={13} />
              Save
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
