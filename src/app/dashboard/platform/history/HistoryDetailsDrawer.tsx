'use client'

import * as React from 'react'
import {
  History,
  UserCircle,
  Building2,
  Clock,
  Tag,
  Link2,
  FileText,
  ArrowRight,
  Code2,
} from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { Badge } from '@/components/ui/Badge'
import type { RawHistory } from '@/repositories/HistoryRepository'
import { cn } from '@/lib/utils'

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

function formatDateTime(dateStr: string | Date): string {
  return new Date(dateStr).toLocaleString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function formatRelativeTime(dateStr: string | Date): string {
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

// ─── Props ────────────────────────────────────────────────────────────────────

export interface HistoryDetailsDrawerProps {
  isOpen: boolean
  record: RawHistory | null
  departments?: { department_id: string; name: string }[]
  onClose: () => void
}

// ─── Component ────────────────────────────────────────────────────────────────

export function HistoryDetailsDrawer({
  isOpen,
  record,
  departments = [],
  onClose,
}: HistoryDetailsDrawerProps) {
  const [showDiff, setShowDiff] = React.useState(false)

  const deptName = record?.department_id
    ? departments.find((d) => d.department_id === record.department_id)?.name
    : null

  const hasChanges = record?.old_values || record?.new_values

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Audit Log Details"
      description={record ? `${record.action} on ${record.entity_name} · ${formatRelativeTime(record.timestamp)}` : undefined}
    >
      {!record ? (
        <div className="flex flex-col items-center justify-center h-40 text-text-muted text-sm gap-2">
          <History size={28} className="opacity-30" />
          <p>Select a record to view details.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">

          {/* Action Header */}
          <div className="flex items-center gap-4 p-4 bg-surface-2 border border-border-color rounded-xl">
            <div
              className={cn(
                'h-11 w-11 rounded-xl flex items-center justify-center shrink-0',
                record.action === 'Delete' && 'bg-error/12 text-error',
                record.action === 'Create' && 'bg-success/12 text-success',
                record.action === 'Update' && 'bg-accent/12 text-accent',
                record.action === 'Archive' && 'bg-warning/12 text-warning',
                !['Delete','Create','Update','Archive'].includes(record.action) && 'bg-surface-3 text-text-muted'
              )}
            >
              <History size={20} />
            </div>
            <div className="flex flex-col gap-1.5 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={getActionVariant(record.action)}>{record.action}</Badge>
                <span className="text-xs text-text-muted">on</span>
                <span className="text-xs font-bold text-text capitalize">{record.entity_name}</span>
              </div>
              <p className="text-[11px] text-text-subtle">{formatDateTime(record.timestamp)}</p>
            </div>
          </div>

          {/* Timeline */}
          <div className="flex flex-col gap-0">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div className="h-6 w-6 rounded-full bg-accent/12 text-accent flex items-center justify-center shrink-0">
                  <Clock size={12} />
                </div>
                <div className="w-px flex-1 min-h-[24px] bg-border-color/50" />
              </div>
              <div className="pb-4">
                <p className="text-xs font-semibold text-text">Event recorded</p>
                <p className="text-[11px] text-text-subtle">{formatDateTime(record.timestamp)}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div className="h-6 w-6 rounded-full bg-surface-3 text-text-muted flex items-center justify-center shrink-0">
                  <UserCircle size={12} />
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-text">Performed by</p>
                <p className="text-[11px] font-mono text-text-subtle">{record.performed_by}</p>
              </div>
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3">
            <MetaCard icon={Tag} label="Entity Type" value={record.entity_name} />
            <MetaCard icon={Link2} label="Entity ID" value={record.entity_id.slice(0, 8) + '…'} mono />
            {deptName && <MetaCard icon={Building2} label="Department" value={deptName} />}
            {record.ip_address && <MetaCard icon={Code2} label="IP Address" value={record.ip_address} mono />}
            {record.remarks && (
              <div className="col-span-2">
                <MetaCard icon={FileText} label="Remarks" value={record.remarks} />
              </div>
            )}
          </div>

          {/* User Agent */}
          {record.user_agent && (
            <div className="flex flex-col gap-1.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-text-subtle">User Agent</p>
              <p className="text-[11px] text-text-muted font-mono break-all leading-relaxed">
                {record.user_agent}
              </p>
            </div>
          )}

          {/* Diff Viewer */}
          {hasChanges && (
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setShowDiff((v) => !v)}
                className="flex items-center gap-2 text-xs font-semibold text-accent hover:text-accent-hover transition-colors"
              >
                <Code2 size={13} />
                {showDiff ? 'Hide' : 'Show'} change diff
              </button>

              {showDiff && (
                <div className="flex flex-col gap-3 animate-fade-in">
                  {record.old_values && (
                    <DiffBlock
                      label="Before"
                      data={record.old_values as Record<string, unknown>}
                      variant="danger"
                    />
                  )}
                  {record.new_values && (
                    <DiffBlock
                      label="After"
                      data={record.new_values as Record<string, unknown>}
                      variant="success"
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {/* System footer */}
          <div className="flex flex-col gap-1 pt-3 border-t border-border-color/50">
            <p className="text-[10px] text-text-subtle">
              History ID: <span className="font-mono">{record.history_id}</span>
            </p>
          </div>

        </div>
      )}
    </Drawer>
  )
}

// ─── MetaCard ─────────────────────────────────────────────────────────────────

function MetaCard({
  icon: Icon,
  label,
  value,
  mono = false,
}: {
  icon: React.ElementType
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex flex-col gap-1 p-3 bg-surface-2 border border-border-color rounded-lg">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-text-subtle">
        <Icon size={10} />
        {label}
      </div>
      <p className={cn('text-xs text-text font-medium break-all', mono && 'font-mono')}>
        {value}
      </p>
    </div>
  )
}

// ─── Diff Block ───────────────────────────────────────────────────────────────

function DiffBlock({
  label,
  data,
  variant,
}: {
  label: string
  data: Record<string, unknown>
  variant: 'success' | 'danger'
}) {
  return (
    <div
      className={cn(
        'rounded-xl border overflow-hidden',
        variant === 'success' && 'border-success/20',
        variant === 'danger' && 'border-error/20'
      )}
    >
      <div
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest',
          variant === 'success' && 'bg-success/8 text-success',
          variant === 'danger' && 'bg-error/8 text-error'
        )}
      >
        {variant === 'danger' ? '−' : '+'} {label}
      </div>
      <div className="p-3 bg-surface overflow-x-auto">
        <pre className="text-[11px] font-mono text-text-muted whitespace-pre-wrap break-all leading-relaxed">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </div>
  )
}
