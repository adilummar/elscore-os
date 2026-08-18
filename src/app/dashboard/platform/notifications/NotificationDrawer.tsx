'use client'

import * as React from 'react'
import {
  Bell,
  Archive,
  Trash2,
  Eye,
  EyeOff,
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
  Tag,
  Building2,
  Link2,
} from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { InboxItem } from './NotificationCenter'
import { cn } from '@/lib/utils'

// ─── Helpers (duplicated locally to avoid circular import) ────────────────────

const CATEGORY_ICONS: Record<string, React.ElementType> = {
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

const PRIORITY_VARIANT: Record<string, 'danger' | 'warning' | 'info' | 'neutral'> = {
  Critical: 'danger',
  High: 'warning',
  Normal: 'info',
  Low: 'neutral',
}

function getCategoryIcon(category: string): React.ElementType {
  return CATEGORY_ICONS[category] || Bell
}

function formatDateTime(dateStr: string | Date): string {
  return new Date(dateStr).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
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
  if (days < 7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString()
}

// ─── Props ────────────────────────────────────────────────────────────────────

export interface NotificationDrawerProps {
  isOpen: boolean
  item: InboxItem | null
  onClose: () => void
  onMarkRead: () => void
  onMarkUnread: () => void
  onArchive: () => void
  onDelete: () => void
  isActionLoading?: boolean
}

// ─── Component ────────────────────────────────────────────────────────────────

export function NotificationDrawer({
  isOpen,
  item,
  onClose,
  onMarkRead,
  onMarkUnread,
  onArchive,
  onDelete,
  isActionLoading = false,
}: NotificationDrawerProps) {
  const n = item?.notification ?? null

  const Icon = n ? getCategoryIcon(n.category) : Bell
  const priorityVariant = PRIORITY_VARIANT[n?.priority || 'Normal'] || 'neutral'

  const footer = item ? (
    <div className="flex items-center gap-2 w-full">
      {!item.is_read ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onMarkRead}
          isLoading={isActionLoading}
          className="gap-1.5"
        >
          <Eye size={13} />
          Mark read
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={onMarkUnread}
          isLoading={isActionLoading}
          className="gap-1.5"
        >
          <EyeOff size={13} />
          Mark unread
        </Button>
      )}
      {!item.is_archived && (
        <Button
          variant="outline"
          size="sm"
          onClick={onArchive}
          isLoading={isActionLoading}
          className="gap-1.5"
        >
          <Archive size={13} />
          Archive
        </Button>
      )}
      <Button
        variant="danger"
        size="sm"
        onClick={onDelete}
        className="gap-1.5 ml-auto"
      >
        <Trash2 size={13} />
        Delete
      </Button>
    </div>
  ) : undefined

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={n?.title || 'Notification Details'}
      description={n ? `${n.category} · ${formatRelativeTime(item?.delivered_at || '')}` : undefined}
      footer={footer}
    >
      {!n ? (
        <div className="flex flex-col items-center justify-center h-40 text-text-muted text-sm gap-2">
          <Bell size={28} className="opacity-30" />
          <p>Notification details unavailable.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">

          {/* Icon + Priority Header Card */}
          <div className="flex items-start gap-4 p-4 bg-surface-2 border border-border-color rounded-xl">
            <div
              className={cn(
                'h-12 w-12 rounded-xl flex items-center justify-center shrink-0',
                priorityVariant === 'danger' && 'bg-error/12 text-error',
                priorityVariant === 'warning' && 'bg-warning/12 text-warning',
                priorityVariant === 'info' && 'bg-accent/12 text-accent',
                priorityVariant === 'neutral' && 'bg-surface-3 text-text-muted',
              )}
            >
              <Icon size={22} />
            </div>
            <div className="flex flex-col gap-1.5 flex-1 min-w-0">
              <h3 className="text-sm font-bold text-text leading-snug">{n.title}</h3>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={priorityVariant}>{n.priority}</Badge>
                <Badge variant="neutral">{n.category}</Badge>
                {item?.is_read && <Badge variant="success">Read</Badge>}
                {item?.is_archived && <Badge variant="neutral">Archived</Badge>}
              </div>
            </div>
          </div>

          {/* Message Body */}
          <div className="flex flex-col gap-1.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-text-subtle">
              Message
            </p>
            <p className="text-sm text-text leading-relaxed whitespace-pre-wrap">{n.message}</p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3">
            <MetaCard
              icon={Tag}
              label="Related Module"
              value={n.related_module}
            />
            {n.related_entity_id && (
              <MetaCard
                icon={Link2}
                label="Entity ID"
                value={n.related_entity_id.slice(0, 8) + '…'}
                mono
              />
            )}
            <MetaCard
              icon={Calendar}
              label="Delivered"
              value={formatDateTime(item?.delivered_at || '')}
            />
            {item?.read_at && (
              <MetaCard
                icon={Eye}
                label="Read at"
                value={formatDateTime(item.read_at)}
              />
            )}
            {item?.archived_at && (
              <MetaCard
                icon={Archive}
                label="Archived at"
                value={formatDateTime(item.archived_at)}
              />
            )}
          </div>

          {/* Remarks */}
          {n.remarks && (
            <div className="flex flex-col gap-1.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-text-subtle">
                Remarks
              </p>
              <p className="text-sm text-text-muted italic leading-relaxed">{n.remarks}</p>
            </div>
          )}

          {/* System Info */}
          <div className="flex flex-col gap-1 pt-2 border-t border-border-color/50">
            <p className="text-[10px] text-text-subtle">
              Notification ID: <span className="font-mono">{n.notification_id}</span>
            </p>
            {n.created_by && (
              <p className="text-[10px] text-text-subtle">
                Created by: <span className="font-mono">{n.created_by}</span>
              </p>
            )}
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
      <p className={cn('text-xs text-text font-medium truncate', mono && 'font-mono')}>
        {value}
      </p>
    </div>
  )
}
