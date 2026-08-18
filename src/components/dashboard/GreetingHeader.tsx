'use client'

import * as React from 'react'
import { RefreshCw, HelpCircle } from 'lucide-react'
import { Tooltip } from '../ui/Tooltip'
import type { UserRole, WidgetState } from './DashboardState'

export interface GreetingHeaderProps {
  employeeName?: string
  role: UserRole
  activeRoleName: string
  assignedRoles: string[]
  showSelector: boolean
  onRoleChange: (role: string) => void
  widgetState: WidgetState
  onStateChange: (state: WidgetState) => void
  lastRefresh: Date
  onManualRefresh: () => void
  refreshCountdown: number
}

export function GreetingHeader({
  employeeName,
  role,
  activeRoleName,
  assignedRoles,
  showSelector,
  onRoleChange,
  widgetState,
  onStateChange,
  lastRefresh,
  onManualRefresh,
  refreshCountdown
}: GreetingHeaderProps) {
  // Compute greeting and formattedDate directly during render to prevent useEffect warnings
  const hr = new Date().getHours()
  const greeting = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'

  const formattedDate = React.useMemo(() => {
    return new Date(lastRefresh).toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }, [lastRefresh])

  const states: { value: WidgetState; label: string; desc: string }[] = [
    { value: 'success', label: 'Success (Data)', desc: 'Renders the default state with metric counts, list items and charts' },
    { value: 'loading', label: 'Loading (Skeleton)', desc: 'Renders standard animated skeleton overlays on all dashboard items' },
    { value: 'empty', label: 'Empty State', desc: 'Renders custom placeholders for lists, activities and upcoming schedules' },
    { value: 'error', label: 'Error State', desc: 'Renders warning alerts with recovery retry actions' }
  ]

  return (
    <div className="flex flex-col gap-6 bg-surface border border-border-color p-6 rounded-xl shadow-sm select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Greetings and Date */}
        <div>
          <h1 className="text-2xl font-bold text-text tracking-tight mb-1 select-text">
            {greeting}, {employeeName || 'User'}
          </h1>
          <p className="text-xs font-semibold text-text-subtle select-text">
            {formattedDate}
          </p>
        </div>

      </div>

      {/* Simulator Toolbar Control Panel */}
      {(showSelector || process.env.NODE_ENV !== 'production') && (
        <div className="border-t border-border-color/50 pt-5 flex flex-col sm:flex-row flex-wrap items-center gap-5 justify-between">
          {/* Role Toggle Selector */}
          {showSelector && (
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="text-xs font-bold text-text-muted shrink-0">
                Active Role:
              </span>
              <select
                value={activeRoleName}
                onChange={e => onRoleChange(e.target.value)}
                className="text-xs font-bold py-2 px-3.5 bg-surface-2 border border-border-color rounded-lg text-text outline-none cursor-pointer focus:border-accent"
              >
                {assignedRoles.map(r => (
                  <option key={r} value={r}>
                    {r} View
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
