'use client'

import * as React from 'react'
import {
  History,
  Download,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  UserCircle,
  Building2,
  Clock,
  ChevronDown,
} from 'lucide-react'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { useToast } from '@/components/ui/Toast'
import { HistoryDetailsDrawer } from './HistoryDetailsDrawer'
import { filterHistoryAction, exportHistoryAction } from './actions'
import type { RawHistory } from '@/repositories/HistoryRepository'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface HistoryRegistryProps {
  initialRecords: RawHistory[]
  departments?: { department_id: string; name: string }[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ACTION_VARIANT: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'neutral'> = {
  Create: 'success',
  Update: 'info',
  Delete: 'danger',
  Archive: 'warning',
  Restore: 'success',
  Login: 'neutral',
  Logout: 'neutral',
  Export: 'neutral',
  View: 'neutral',
}

function getActionVariant(action: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
  return ACTION_VARIANT[action] || 'neutral'
}

function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString()
}

// ─── Component ────────────────────────────────────────────────────────────────

export function HistoryRegistry({ initialRecords, departments = [] }: HistoryRegistryProps) {
  const toast = useToast()

  // Records state (supports refresh via server action)
  const [records, setRecords] = React.useState<RawHistory[]>(initialRecords)
  const [isLoading, setIsLoading] = React.useState(false)

  // Drawer
  const [selectedRecord, setSelectedRecord] = React.useState<RawHistory | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false)

  // Filters
  const [filterEntity, setFilterEntity] = React.useState<string>('')
  const [filterAction, setFilterAction] = React.useState<string>('all')
  const [filterDept, setFilterDept] = React.useState<string>('all')
  const [isFiltersOpen, setIsFiltersOpen] = React.useState(false)

  // Pagination
  const [page, setPage] = React.useState(0)
  const PAGE_SIZE = 50

  // ── Derived ─────────────────────────────────────────────────────────────────

  const uniqueActions = Array.from(new Set(records.map((r) => r.action)))
  const uniqueEntities = Array.from(new Set(records.map((r) => r.entity_name)))

  const filtered = React.useMemo(() => {
    return records.filter((r) => {
      if (filterAction !== 'all' && r.action !== filterAction) return false
      if (filterDept !== 'all' && r.department_id !== filterDept) return false
      if (filterEntity && !r.entity_name.toLowerCase().includes(filterEntity.toLowerCase())) return false
      return true
    })
  }, [records, filterAction, filterDept, filterEntity])

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleOpenDrawer = (record: RawHistory) => {
    setSelectedRecord(record)
    setIsDrawerOpen(true)
  }

  const handleRefresh = async () => {
    setIsLoading(true)
    const res = await filterHistoryAction({ limit: PAGE_SIZE, offset: page * PAGE_SIZE })
    setIsLoading(false)
    if (res.success) {
      setRecords(res.data)
      toast.success('Refreshed', 'Audit history updated.')
    } else {
      toast.error('Refresh Failed', res.error)
    }
  }

  const handleFilter = async () => {
    setIsLoading(true)
    const res = await filterHistoryAction({
      departmentId: filterDept !== 'all' ? filterDept : undefined,
      limit: PAGE_SIZE,
      offset: 0,
    })
    setIsLoading(false)
    if (res.success) {
      setRecords(res.data)
      setPage(0)
    } else {
      toast.error('Filter Failed', res.error)
    }
  }

  const handleExport = async () => {
    const res = await exportHistoryAction({
      departmentId: filterDept !== 'all' ? filterDept : undefined,
    })
    if (res.success) {
      const blob = new Blob([res.data], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `audit_history_${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Export Complete', `${filtered.length} records exported as JSON.`)
    } else {
      toast.error('Export Failed', res.error)
    }
  }

  // ── Columns ─────────────────────────────────────────────────────────────────

  const columns: Column<RawHistory>[] = [
    {
      key: 'timestamp',
      label: 'Timestamp',
      sortable: true,
      render: (val: string) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-text">{formatRelativeTime(val)}</span>
          <span className="text-[10px] text-text-subtle font-mono">{formatDateTime(val)}</span>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      sortable: true,
      render: (val: string) => (
        <Badge variant={getActionVariant(val)}>{val}</Badge>
      ),
    },
    {
      key: 'entity_name',
      label: 'Entity',
      sortable: true,
      render: (val: string, item) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-text capitalize">{val}</span>
          <span className="text-[10px] font-mono text-text-subtle">
            {item.entity_id.slice(0, 8)}…
          </span>
        </div>
      ),
    },
    {
      key: 'performed_by',
      label: 'Performed By',
      render: (val: string) => (
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-full bg-accent/15 text-accent flex items-center justify-center shrink-0">
            <UserCircle size={13} />
          </div>
          <span className="text-xs font-mono text-text-muted">{val.slice(0, 8)}…</span>
        </div>
      ),
    },
    {
      key: 'department_id',
      label: 'Department',
      render: (val: string | null) => {
        if (!val) return <span className="text-text-subtle text-xs">—</span>
        const dept = departments.find((d) => d.department_id === val)
        return <span className="text-xs text-text">{dept?.name || val.slice(0, 8) + '…'}</span>
      },
    },
    {
      key: 'changes',
      label: 'Changes',
      render: (_val, item) => {
        const hasChanges = item.old_values || item.new_values
        return hasChanges ? (
          <Badge variant="info" outline>Diff available</Badge>
        ) : (
          <span className="text-text-subtle text-xs">—</span>
        )
      },
    },
    {
      key: 'view',
      label: '',
      render: (_val, item) => (
        <Button
          variant="ghost"
          size="sm"
          isIconOnly
          onClick={(e) => { e.stopPropagation(); handleOpenDrawer(item) }}
          aria-label="View details"
          className="opacity-0 group-hover:opacity-100"
        >
          <Eye size={14} />
        </Button>
      ),
    },
  ]

  const filterOptions = [
    {
      key: 'action' as keyof RawHistory,
      label: 'Action',
      options: [
        { value: 'all', label: 'All Actions' },
        ...uniqueActions.map((a) => ({ value: a, label: a })),
      ],
    },
    {
      key: 'entity_name' as keyof RawHistory,
      label: 'Entity',
      options: [
        { value: 'all', label: 'All Entities' },
        ...uniqueEntities.map((e) => ({ value: e, label: e })),
      ],
    },
  ]

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-text tracking-tight flex items-center gap-2">
            <History size={22} className="text-accent" />
            Audit History
          </h1>
          <p className="text-sm text-text-muted">
            Immutable audit trail of all system events and data changes.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            isLoading={isLoading}
            className="gap-1.5"
          >
            <Clock size={14} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={filtered.length === 0}
            className="gap-1.5"
          >
            <Download size={14} />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Events', value: records.length },
          { label: 'Visible', value: filtered.length },
          { label: 'Unique Entities', value: uniqueEntities.length },
          { label: 'Unique Actors', value: new Set(records.map((r) => r.performed_by)).size },
        ].map((stat) => (
          <div
            key={stat.label}
            className="p-3 bg-surface-2 border border-border-color rounded-xl flex flex-col gap-0.5"
          >
            <span className="text-[10px] font-bold uppercase tracking-widest text-text-subtle">
              {stat.label}
            </span>
            <span className="text-xl font-bold text-text">{stat.value}</span>
          </div>
        ))}
      </div>

      {/* Advanced Filter Panel */}
      {departments.length > 0 && (
        <div className="border border-border-color rounded-xl overflow-hidden">
          <button
            className="w-full flex items-center justify-between px-4 py-3 bg-surface-2 text-xs font-semibold text-text hover:bg-surface-3 transition-colors"
            onClick={() => setIsFiltersOpen((v) => !v)}
          >
            <span className="flex items-center gap-2">
              <Filter size={13} />
              Advanced Filters
              {filterDept !== 'all' && (
                <Badge variant="info" className="text-[10px]">Active</Badge>
              )}
            </span>
            <ChevronDown
              size={14}
              className={cn('transition-transform', isFiltersOpen && 'rotate-180')}
            />
          </button>
          {isFiltersOpen && (
            <div className="p-4 flex flex-wrap gap-3 animate-fade-in">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-subtle">
                  Department
                </label>
                <select
                  className="text-xs bg-surface border border-border-color rounded-lg px-3 py-2 text-text outline-none focus:ring-2 focus:ring-accent-ring"
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                >
                  <option value="all">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.department_id} value={d.department_id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <Button variant="primary" size="sm" onClick={handleFilter} isLoading={isLoading}>
                  Apply Filters
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Data Table */}
      <DataTable<RawHistory>
        columns={columns}
        data={filtered}
        uniqueKey="history_id"
        isLoading={isLoading}
        emptyTitle="No audit records found"
        emptyDescription="No system events have been logged yet, or your filters returned no results."
        filterOptions={filterOptions as any}
        onRowClick={handleOpenDrawer}
      />

      {/* History Details Drawer */}
      <HistoryDetailsDrawer
        isOpen={isDrawerOpen}
        record={selectedRecord}
        departments={departments}
        onClose={() => setIsDrawerOpen(false)}
      />
    </div>
  )
}
