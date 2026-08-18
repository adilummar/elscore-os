'use client'

import * as React from 'react'
import {
  Bell,
  Plus,
  CheckCheck,
  Archive,
  Trash2,
  Eye,
  EyeOff,
  MoreHorizontal,
  Search,
  Filter,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  Megaphone,
  ShieldAlert,
  GraduationCap,
  DollarSign,
  UserCheck,
  Calendar,
  Clock,
  ClipboardList,
} from 'lucide-react'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import { NotificationDrawer } from './NotificationDrawer'
import {
  createNotificationAction,
  markNotificationReadAction,
  markNotificationUnreadAction,
  archiveNotificationAction,
  deleteNotificationAction,
} from './actions'
import type { RawNotification } from '@/repositories/NotificationRepository'
import type { RawNotificationRecipient } from '@/repositories/NotificationRecipientRepository'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export type InboxItem = RawNotificationRecipient & {
  notification: RawNotification | null
}

export interface NotificationCenterProps {
  inbox: InboxItem[]
  currentEmployeeId: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

function formatRelativeTime(dateStr: string): string {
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

// ─── Component ────────────────────────────────────────────────────────────────

export function NotificationCenter({ inbox, currentEmployeeId }: NotificationCenterProps) {
  const toast = useToast()

  // Drawer
  const [selectedItem, setSelectedItem] = React.useState<InboxItem | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false)

  // Filters
  const [filterStatus, setFilterStatus] = React.useState<'all' | 'unread' | 'archived'>('all')
  const [filterCategory, setFilterCategory] = React.useState<string>('all')
  const [filterPriority, setFilterPriority] = React.useState<string>('all')
  const [searchText, setSearchText] = React.useState('')

  // Selection
  const [selectedKeys, setSelectedKeys] = React.useState<Set<string>>(new Set())

  // Loading states
  const [actionLoadingId, setActionLoadingId] = React.useState<string | null>(null)
  const [isBulkProcessing, setIsBulkProcessing] = React.useState(false)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = React.useState(false)
  const [deletingId, setDeletingId] = React.useState<string | null>(null)

  // ── Derived data ────────────────────────────────────────────────────────────

  const filtered = React.useMemo(() => {
    return inbox.filter((item) => {
      const n = item.notification
      if (!n) return false

      // Status filter
      if (filterStatus === 'unread' && item.is_read) return false
      if (filterStatus === 'archived' && !item.is_archived) return false
      if (filterStatus === 'all' && item.is_archived) return false  // hide archived in "all"

      // Category filter
      if (filterCategory !== 'all' && n.category !== filterCategory) return false

      // Priority filter
      if (filterPriority !== 'all' && n.priority !== filterPriority) return false

      // Search
      if (searchText) {
        const q = searchText.toLowerCase()
        const matches =
          n.title.toLowerCase().includes(q) ||
          n.message.toLowerCase().includes(q) ||
          n.category.toLowerCase().includes(q)
        if (!matches) return false
      }

      return true
    })
  }, [inbox, filterStatus, filterCategory, filterPriority, searchText])

  const unreadCount = inbox.filter((i) => !i.is_read && !i.is_archived).length
  const categories = Array.from(new Set(inbox.map((i) => i.notification?.category).filter(Boolean)))

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleOpenDrawer = (item: InboxItem) => {
    setSelectedItem(item)
    setIsDrawerOpen(true)
    // Auto-mark as read on open
    if (!item.is_read) {
      handleMarkRead(item.notification_recipient_id, item.notification_id)
    }
  }

  const handleMarkRead = async (recipientRowId: string, notifId: string) => {
    setActionLoadingId(recipientRowId)
    const res = await markNotificationReadAction(notifId)
    setActionLoadingId(null)
    if (!res.success) toast.error('Failed', res.error)
  }

  const handleMarkUnread = async (notifId: string, recipientRowId: string) => {
    setActionLoadingId(recipientRowId)
    const res = await markNotificationUnreadAction(notifId)
    setActionLoadingId(null)
    if (res.success) toast.success('Marked unread', 'Notification restored to unread.')
    else toast.error('Failed', res.error)
  }

  const handleArchive = async (notifId: string, recipientRowId: string) => {
    setActionLoadingId(recipientRowId)
    const res = await archiveNotificationAction(notifId)
    setActionLoadingId(null)
    if (res.success) {
      toast.success('Archived', 'Notification archived.')
      if (selectedItem?.notification_id === notifId) setIsDrawerOpen(false)
    } else {
      toast.error('Failed', res.error)
    }
  }

  const handleDeleteRequest = (notifId: string) => {
    setDeletingId(notifId)
    setIsDeleteConfirmOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deletingId) return
    const res = await deleteNotificationAction(deletingId)
    setIsDeleteConfirmOpen(false)
    setDeletingId(null)
    if (res.success) {
      toast.success('Deleted', 'Notification removed.')
      setIsDrawerOpen(false)
    } else {
      toast.error('Delete Failed', res.error)
    }
  }

  // Bulk mark-read
  const handleBulkMarkRead = async () => {
    if (selectedKeys.size === 0) return
    setIsBulkProcessing(true)
    const ids = Array.from(selectedKeys)
    let failCount = 0
    for (const id of ids) {
      const item = filtered.find((i) => i.notification_recipient_id === id)
      if (!item?.is_read) {
        const res = await markNotificationReadAction(item!.notification_id)
        if (!res.success) failCount++
      }
    }
    setIsBulkProcessing(false)
    setSelectedKeys(new Set())
    if (failCount === 0) toast.success('Bulk Read', `Marked ${ids.length} notification(s) as read.`)
    else toast.error('Partial Failure', `${failCount} notification(s) could not be updated.`)
  }

  // Bulk archive
  const handleBulkArchive = async () => {
    if (selectedKeys.size === 0) return
    setIsBulkProcessing(true)
    const ids = Array.from(selectedKeys)
    let failCount = 0
    for (const id of ids) {
      const item = filtered.find((i) => i.notification_recipient_id === id)
      if (item) {
        const res = await archiveNotificationAction(item.notification_id)
        if (!res.success) failCount++
      }
    }
    setIsBulkProcessing(false)
    setSelectedKeys(new Set())
    if (failCount === 0) toast.success('Bulk Archive', `Archived ${ids.length} notification(s).`)
    else toast.error('Partial Failure', `${failCount} notification(s) could not be archived.`)
  }

  // Export visible notifications as CSV
  const handleExport = () => {
    const rows = filtered.map((i) => ({
      id: i.notification_id,
      title: i.notification?.title || '',
      message: i.notification?.message || '',
      category: i.notification?.category || '',
      priority: i.notification?.priority || '',
      is_read: i.is_read,
      is_archived: i.is_archived,
      delivered_at: i.delivered_at,
    }))
    const header = Object.keys(rows[0] || {}).join(',')
    const body = rows.map((r) => Object.values(r).map((v) => `"${v}"`).join(',')).join('\n')
    const csv = `${header}\n${body}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `notifications_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Exported', `${rows.length} notification(s) exported as CSV.`)
  }

  // ── Columns ─────────────────────────────────────────────────────────────────

  const columns: Column<InboxItem>[] = [
    {
      key: 'notification_id',
      label: 'Notification',
      render: (_val, item) => {
        const n = item.notification
        if (!n) return <span className="text-text-muted text-xs italic">Unavailable</span>
        const Icon = getCategoryIcon(n.category)
        return (
          <div className="flex items-center gap-3 py-1">
            <div
              className={cn(
                'h-8 w-8 rounded-lg flex items-center justify-center shrink-0',
                !item.is_read
                  ? 'bg-accent/15 text-accent'
                  : 'bg-surface-3 text-text-muted'
              )}
            >
              <Icon size={15} />
            </div>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span
                className={cn(
                  'text-xs truncate max-w-[260px]',
                  !item.is_read ? 'font-bold text-text' : 'font-medium text-text-muted'
                )}
              >
                {!item.is_read && (
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent mr-1.5 mb-0.5" />
                )}
                {n.title}
              </span>
              <span className="text-[11px] text-text-subtle truncate max-w-[260px]">
                {n.message}
              </span>
            </div>
          </div>
        )
      },
    },
    {
      key: 'category',
      label: 'Category',
      sortable: true,
      render: (_val, item) =>
        item.notification ? (
          <Badge variant="neutral">{item.notification.category}</Badge>
        ) : null,
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (_val, item) => {
        const p = item.notification?.priority || 'Normal'
        return <Badge variant={PRIORITY_VARIANT[p] || 'neutral'}>{p}</Badge>
      },
    },
    {
      key: 'is_read',
      label: 'Status',
      render: (_val, item) =>
        item.is_archived ? (
          <Badge variant="neutral">Archived</Badge>
        ) : item.is_read ? (
          <Badge variant="success">Read</Badge>
        ) : (
          <Badge variant="info">Unread</Badge>
        ),
    },
    {
      key: 'delivered_at',
      label: 'Received',
      sortable: true,
      render: (val: string) => (
        <span className="text-xs text-text-muted">{formatRelativeTime(val)}</span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (_val, item) => (
        <NotificationActionMenu
          item={item}
          isLoading={actionLoadingId === item.notification_recipient_id}
          onMarkRead={() => handleMarkRead(item.notification_recipient_id, item.notification_id)}
          onMarkUnread={() => handleMarkUnread(item.notification_id, item.notification_recipient_id)}
          onArchive={() => handleArchive(item.notification_id, item.notification_recipient_id)}
          onDelete={() => handleDeleteRequest(item.notification_id)}
        />
      ),
    },
  ]

  const filterOptions = [
    {
      key: 'category' as keyof InboxItem,
      label: 'Category',
      options: [
        { value: 'all', label: 'All Categories' },
        ...categories.map((c) => ({ value: c!, label: c! })),
      ],
    },
    {
      key: 'priority' as keyof InboxItem,
      label: 'Priority',
      options: [
        { value: 'all', label: 'All Priorities' },
        { value: 'Critical', label: 'Critical' },
        { value: 'High', label: 'High' },
        { value: 'Normal', label: 'Normal' },
        { value: 'Low', label: 'Low' },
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
            <Bell size={22} className="text-accent" />
            Notification Center
            {unreadCount > 0 && (
              <span className="text-xs font-bold text-white bg-accent px-2 py-0.5 rounded-full">
                {unreadCount} new
              </span>
            )}
          </h1>
          <p className="text-sm text-text-muted">
            Manage your inbox, read receipts, and notification preferences.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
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

      {/* Status Tabs */}
      <div className="flex items-center gap-1 p-1 bg-surface-2 rounded-xl border border-border-color w-fit">
        {(['all', 'unread', 'archived'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterStatus(tab)}
            className={cn(
              'px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all',
              filterStatus === tab
                ? 'bg-surface text-text shadow-sm border border-border-color'
                : 'text-text-muted hover:text-text'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Bulk Action Bar */}
      {selectedKeys.size > 0 && (
        <div className="flex items-center gap-3 px-4 py-2.5 bg-accent/8 border border-accent/20 rounded-xl animate-fade-in">
          <span className="text-xs font-semibold text-accent">
            {selectedKeys.size} selected
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant="outline"
              size="sm"
              isLoading={isBulkProcessing}
              onClick={handleBulkMarkRead}
              className="gap-1.5"
            >
              <CheckCheck size={13} /> Mark read
            </Button>
            <Button
              variant="outline"
              size="sm"
              isLoading={isBulkProcessing}
              onClick={handleBulkArchive}
              className="gap-1.5"
            >
              <Archive size={13} /> Archive
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedKeys(new Set())}
              className="text-text-muted"
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Data Table */}
      <DataTable<InboxItem>
        columns={columns}
        data={filtered}
        uniqueKey="notification_recipient_id"
        emptyTitle="Your inbox is empty"
        emptyDescription={
          filterStatus === 'archived'
            ? 'No archived notifications found.'
            : filterStatus === 'unread'
            ? 'You have no unread notifications.'
            : 'You have no notifications yet.'
        }
        filterOptions={filterOptions as any}
        onRowClick={handleOpenDrawer}
        onSelectionChange={setSelectedKeys as any}
      />

      {/* Notification Drawer */}
      <NotificationDrawer
        isOpen={isDrawerOpen}
        item={selectedItem}
        onClose={() => setIsDrawerOpen(false)}
        onMarkRead={() =>
          selectedItem && handleMarkRead(selectedItem.notification_recipient_id, selectedItem.notification_id)
        }
        onMarkUnread={() =>
          selectedItem && handleMarkUnread(selectedItem.notification_id, selectedItem.notification_recipient_id)
        }
        onArchive={() =>
          selectedItem && handleArchive(selectedItem.notification_id, selectedItem.notification_recipient_id)
        }
        onDelete={() => selectedItem && handleDeleteRequest(selectedItem.notification_id)}
        isActionLoading={!!selectedItem && actionLoadingId === selectedItem.notification_recipient_id}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Notification"
        description="This notification will be permanently removed. Recipients who have not read it will lose access. This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}

// ─── Action Menu ──────────────────────────────────────────────────────────────

interface NotificationActionMenuProps {
  item: InboxItem
  isLoading: boolean
  onMarkRead: () => void
  onMarkUnread: () => void
  onArchive: () => void
  onDelete: () => void
}

function NotificationActionMenu({
  item,
  isLoading,
  onMarkRead,
  onMarkUnread,
  onArchive,
  onDelete,
}: NotificationActionMenuProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <Button
        variant="ghost"
        size="sm"
        isIconOnly
        isLoading={isLoading}
        onClick={() => setOpen((v) => !v)}
        className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-text"
        aria-label="Notification actions"
      >
        <MoreHorizontal size={15} />
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-8 z-50 w-44 bg-surface border border-border-color rounded-xl shadow-lg overflow-hidden animate-scale-up">
            {!item.is_read ? (
              <ActionItem icon={Eye} label="Mark as read" onClick={() => { setOpen(false); onMarkRead() }} />
            ) : (
              <ActionItem icon={EyeOff} label="Mark as unread" onClick={() => { setOpen(false); onMarkUnread() }} />
            )}
            {!item.is_archived && (
              <ActionItem icon={Archive} label="Archive" onClick={() => { setOpen(false); onArchive() }} />
            )}
            <div className="border-t border-border-color/50 my-0.5" />
            <ActionItem icon={Trash2} label="Delete" onClick={() => { setOpen(false); onDelete() }} danger />
          </div>
        </>
      )}
    </div>
  )
}

function ActionItem({
  icon: Icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ElementType
  label: string
  onClick: () => void
  danger?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium transition-colors hover:bg-surface-2',
        danger ? 'text-error' : 'text-text'
      )}
    >
      <Icon size={13} />
      {label}
    </button>
  )
}
