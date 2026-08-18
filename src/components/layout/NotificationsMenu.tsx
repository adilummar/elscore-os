'use client'

import * as React from 'react'
import { Bell, CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'


export interface NotificationItem {
  id: string
  title: string
  description: string
  time: string
  variant: 'success' | 'warning' | 'danger' | 'info'
  read: boolean
}

export function NotificationsMenu() {
  const [isOpen, setIsOpen] = React.useState(false)
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([
    {
      id: '1',
      title: 'Lead Assigned',
      description: 'New referral lead has been assigned to your sales queue.',
      time: '10 mins ago',
      variant: 'info',
      read: false
    },
    {
      id: '2',
      title: 'Follow-up Due',
      description: 'Scheduled follow-up call with guardian is due today.',
      time: '30 mins ago',
      variant: 'warning',
      read: false
    },
    {
      id: '3',
      title: 'Payment Received',
      description: 'Admission fee payment confirmed for student enrollment.',
      time: '2 hours ago',
      variant: 'success',
      read: true
    }
  ])

  const unreadCount = notifications.filter(n => !n.read).length

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const clearNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const IconMap = {
    success: CheckCircle2,
    warning: AlertTriangle,
    danger: AlertCircle,
    info: Info
  }

  return (
    <div className="relative">
      {/* Bell Trigger */}
      <button
        onClick={() => setIsOpen(prev => !prev)}
        className="relative p-2 rounded-full hover:bg-surface-3 transition-colors text-text-muted hover:text-text cursor-pointer outline-none focus:ring-2 focus:ring-accent-ring"
        aria-label="View notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent animate-pulse" />
        )}
      </button>

      {/* Popover overlay */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          
          <div className="absolute right-0 mt-2 w-80 bg-surface border border-border-color rounded-xl shadow-lg z-50 flex flex-col max-h-[400px] overflow-hidden animate-scale-up">
            
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border-color bg-surface-2 select-none">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-text uppercase tracking-wider">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-bold text-white bg-accent px-1.5 py-0.5 rounded-full select-none">
                    {unreadCount} new
                  </span>
                )}
              </div>
              
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-[10px] font-bold text-accent hover:text-accent-hover transition-colors cursor-pointer"
                >
                  Mark all read
                </button>
              )}
            </div>

            {/* Notifications List */}
            <div className="overflow-y-auto flex-1 select-text">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-text-muted flex flex-col items-center justify-center gap-1.5">
                  <Bell size={22} className="text-text-subtle" />
                  <span>All caught up! No notifications.</span>
                </div>
              ) : (
                notifications.map(n => {
                  const NotificationIcon = IconMap[n.variant]
                  return (
                    <div
                      key={n.id}
                      className={cn(
                        'flex gap-3 p-4 border-b border-border-color/50 transition-colors select-text hover:bg-surface-2 cursor-pointer',
                        !n.read && 'bg-accent/4 hover:bg-accent/6'
                      )}
                    >
                      <div
                        className={cn(
                          'h-7 w-7 rounded-md flex items-center justify-center shrink-0 mt-0.5',
                          n.variant === 'success' && 'bg-success/12 text-success',
                          n.variant === 'warning' && 'bg-warning/12 text-warning',
                          n.variant === 'danger' && 'bg-error/12 text-error',
                          n.variant === 'info' && 'bg-accent/12 text-accent'
                        )}
                      >
                        <NotificationIcon size={16} />
                      </div>
                      
                      <div className="flex-1 flex flex-col gap-0.5 select-text">
                        <div className="flex items-start justify-between gap-2">
                          <h6 className="text-xs font-bold text-text tracking-tight m-0 select-text">
                            {n.title}
                          </h6>
                          <button
                            onClick={e => clearNotification(n.id, e)}
                            className="text-text-subtle hover:text-text p-0.5 rounded-full hover:bg-surface-3 transition-colors cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </div>
                        <p className="text-[11px] text-text-muted leading-relaxed m-0 select-text">
                          {n.description}
                        </p>
                        <span className="text-[9px] text-text-subtle select-none mt-1 font-semibold">
                          {n.time}
                        </span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

          </div>
        </>
      )}
    </div>
  )
}
