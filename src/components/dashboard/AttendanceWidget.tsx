'use client'

import * as React from 'react'
import { Clock, Play, Pause, LogOut, CheckCircle2, Coffee } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'

export interface AttendanceWidgetProps {
  employeeName?: string
}

export function AttendanceWidget({ employeeName = 'Sales Head' }: AttendanceWidgetProps) {
  const [status, setStatus] = React.useState<'Not Checked In' | 'Checked In' | 'On Break' | 'Checked Out'>('Not Checked In')
  const [checkInTime, setCheckInTime] = React.useState<string | null>(null)
  const [checkOutTime, setCheckOutTime] = React.useState<string | null>(null)
  const [breakStartTime, setBreakStartTime] = React.useState<string | null>(null)
  const [totalBreakMinutes, setTotalBreakMinutes] = React.useState<number>(0)
  const [workingMinutes, setWorkingMinutes] = React.useState<number>(0)

  const todayStr = React.useMemo(() => new Date().toISOString().split('T')[0], [])
  const storageKey = `elscore_attendance_${todayStr}`

  // Load persisted state on mount
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.status) setStatus(parsed.status)
        if (parsed.checkInTime) setCheckInTime(parsed.checkInTime)
        if (parsed.checkOutTime) setCheckOutTime(parsed.checkOutTime)
        if (parsed.breakStartTime) setBreakStartTime(parsed.breakStartTime)
        if (parsed.totalBreakMinutes !== undefined) setTotalBreakMinutes(parsed.totalBreakMinutes)
        if (parsed.workingMinutes !== undefined) setWorkingMinutes(parsed.workingMinutes)
      }
    } catch (e) {
      console.warn('Failed to load attendance state:', e)
    }
  }, [storageKey])

  const saveState = (newState: Record<string, any>) => {
    try {
      const currentData = {
        status,
        checkInTime,
        checkOutTime,
        breakStartTime,
        totalBreakMinutes,
        workingMinutes,
        ...newState
      }
      localStorage.setItem(storageKey, JSON.stringify(currentData))
    } catch (e) {
      console.warn('Failed to save attendance state:', e)
    }
  }

  // Live timer tick
  React.useEffect(() => {
    let interval: any = null
    if (status === 'Checked In' && checkInTime) {
      const calcWorkingMins = () => {
        const start = new Date(checkInTime).getTime()
        const now = Date.now()
        const elapsed = Math.floor((now - start) / 1000 / 60) - totalBreakMinutes
        const updatedWorkMins = Math.max(0, elapsed)
        setWorkingMinutes(updatedWorkMins)
        saveState({ workingMinutes: updatedWorkMins })
      }
      calcWorkingMins()
      interval = setInterval(calcWorkingMins, 10000)
    }
    return () => clearInterval(interval)
  }, [status, checkInTime, totalBreakMinutes])

  const handleCheckIn = () => {
    if (status !== 'Not Checked In') return
    const nowIso = new Date().toISOString()
    setCheckInTime(nowIso)
    setStatus('Checked In')
    saveState({ status: 'Checked In', checkInTime: nowIso })
  }

  const handleStartBreak = () => {
    if (status !== 'Checked In') return
    const nowIso = new Date().toISOString()
    setBreakStartTime(nowIso)
    setStatus('On Break')
    saveState({ status: 'On Break', breakStartTime: nowIso })
  }

  const handleEndBreak = () => {
    if (status !== 'On Break' || !breakStartTime) return
    const breakEnd = new Date().getTime()
    const breakStart = new Date(breakStartTime).getTime()
    const addedBreakMins = Math.floor((breakEnd - breakStart) / 1000 / 60)
    const newTotalBreakMins = totalBreakMinutes + addedBreakMins
    setTotalBreakMinutes(newTotalBreakMins)
    setBreakStartTime(null)
    setStatus('Checked In')
    saveState({ status: 'Checked In', breakStartTime: null, totalBreakMinutes: newTotalBreakMins })
  }

  const handleCheckOut = () => {
    if (status === 'Not Checked In' || status === 'Checked Out') return
    if (status === 'On Break') handleEndBreak()
    const nowIso = new Date().toISOString()
    setCheckOutTime(nowIso)
    setStatus('Checked Out')
    saveState({ status: 'Checked Out', checkOutTime: nowIso })
  }

  const formatMinutes = (mins: number) => {
    const hrs = Math.floor(mins / 60)
    const rem = mins % 60
    return `${hrs}h ${rem}m`
  }

  const formatTimeStr = (isoStr: string | null) => {
    if (!isoStr) return '—'
    return new Date(isoStr).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <Card className="select-none bg-surface shadow-md">
      <CardHeader className="pb-3 border-b border-border-color/30 flex flex-row items-center justify-between">
        <CardTitle className="text-xs font-bold uppercase tracking-wider text-text flex items-center gap-2">
          <Clock size={16} className="text-accent" />
          <span>Today&apos;s Attendance ({employeeName})</span>
        </CardTitle>
        <Badge
          variant={
            status === 'Checked In' ? 'success' : status === 'On Break' ? 'warning' : status === 'Checked Out' ? 'neutral' : 'info'
          }
          className="text-[10px] py-0.5 px-2 font-bold"
        >
          {status}
        </Badge>
      </CardHeader>

      <CardContent className="pt-4 flex flex-col gap-4">
        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-surface-2 p-3 rounded-xl border border-border-color/30 text-xs shadow-sm">
          <div className="flex flex-col">
            <span className="text-[10px] text-text-subtle font-medium">Check In</span>
            <span className="font-bold text-text">{formatTimeStr(checkInTime)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-text-subtle font-medium">Check Out</span>
            <span className="font-bold text-text">{formatTimeStr(checkOutTime)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-text-subtle font-medium">Work Duration</span>
            <span className="font-bold text-emerald-400">{formatMinutes(workingMinutes)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-text-subtle font-medium">Break Duration</span>
            <span className="font-bold text-warning">{formatMinutes(totalBreakMinutes)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          {status === 'Not Checked In' && (
            <Button variant="primary" size="sm" onClick={handleCheckIn} className="flex-1 flex items-center justify-center gap-1.5 font-bold">
              <Play size={14} />
              <span>Check In</span>
            </Button>
          )}

          {status === 'Checked In' && (
            <>
              <Button variant="secondary" size="sm" onClick={handleStartBreak} className="flex-1 flex items-center justify-center gap-1.5 font-bold text-amber-300">
                <Coffee size={14} />
                <span>Start Break</span>
              </Button>
              <Button variant="danger" size="sm" onClick={handleCheckOut} className="flex-1 flex items-center justify-center gap-1.5 font-bold">
                <LogOut size={14} />
                <span>Check Out</span>
              </Button>
            </>
          )}

          {status === 'On Break' && (
            <Button variant="primary" size="sm" onClick={handleEndBreak} className="flex-1 flex items-center justify-center gap-1.5 font-bold bg-amber-600 hover:bg-amber-500">
              <Pause size={14} />
              <span>End Break</span>
            </Button>
          )}

          {status === 'Checked Out' && (
            <div className="w-full text-center py-2 bg-surface-2 rounded-lg text-xs text-text-muted font-medium flex items-center justify-center gap-1.5 border border-border-color/30">
              <CheckCircle2 size={14} className="text-success" />
              <span>Attendance shift completed for today ({formatTimeStr(checkOutTime)}).</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
