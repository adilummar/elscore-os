'use client'

import * as React from 'react'
import { getDelegationsAction, createDelegationAction, checkAndExpireDelegationsAction } from './actions'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export default function DelegationPage() {
  const [assignments, setAssignments] = React.useState<any[]>([])
  const [roles, setRoles] = React.useState<any[]>([])
  const [employees, setEmployees] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [success, setSuccess] = React.useState('')

  // Form states
  const [employeeId, setEmployeeId] = React.useState('')
  const [actingRoleId, setActingRoleId] = React.useState('')
  const [startDate, setStartDate] = React.useState('')
  const [endDate, setEndDate] = React.useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')
    const res = await getDelegationsAction()
    if (res.success && res.data) {
      setAssignments(res.data.assignments || [])
      setRoles(res.data.roles || [])
      setEmployees(res.data.employees || [])

      if (res.data.employees.length > 0) setEmployeeId(res.data.employees[0].employee_id)
      if (res.data.roles.length > 0) setActingRoleId(res.data.roles[0].role_id)
    } else {
      setError(res.error || 'Failed to load delegation structures.')
    }
    setLoading(false)
  }

  React.useEffect(() => {
    loadData()
  }, [])

  const handleSubmitDelegation = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!employeeId || !actingRoleId || !startDate || !endDate) {
      setError('Please complete all form fields.')
      return
    }

    const res = await createDelegationAction(employeeId, actingRoleId, startDate, endDate)
    if (res.success) {
      setSuccess('Temporary acting role delegation created successfully.')
      setStartDate('')
      setEndDate('')
      loadData()
    } else {
      setError(res.error || 'Failed to create delegation.')
    }
  }

  const handleTriggerExpiryCheck = async () => {
    setError('')
    setSuccess('')
    const res = await checkAndExpireDelegationsAction()
    if (res.success) {
      setSuccess(`Delegation scanning complete. Expired ${res.expiredCount} elapsed acting configs.`)
      loadData()
    } else {
      setError(res.error || 'Failed to execute expiry scanning.')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-text-muted">
        Loading delegation structures...
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 max-w-5xl animate-fade-in text-white p-6">
      <div className="flex justify-between items-start gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-text">Temporary Role Delegation</h1>
          <p className="text-sm text-text-muted">Manage proxy permissions and active temporary acting designations configurations.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleTriggerExpiryCheck}>
          Run Expiry Sweeper Scan
        </Button>
      </div>

      {error && (
        <div className="bg-rose-950/60 border border-rose-800 text-rose-300 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-emerald-950/60 border border-emerald-800 text-emerald-300 p-4 rounded-xl text-sm">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Active Delegations List */}
        <div className="lg:col-span-8 bg-surface border border-border-color/30 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-text mb-4">Active & Historic Delegations</h2>
          {assignments.length === 0 ? (
            <p className="text-xs text-text-subtle py-6 text-center">No temporary delegation records active.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {assignments.map(item => {
                const emp = employees.find(e => e.employee_id === item.employee_id)
                const role = roles.find(r => r.role_id === item.acting_role_id)
                return (
                  <div key={item.temporary_acting_assignment_id} className="p-4 bg-surface-2 border border-border-color/30 rounded-xl flex justify-between items-center gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-text">
                          {emp ? `${emp.first_name} ${emp.last_name}` : 'Unknown Staff'}
                        </span>
                        <span className="text-text-subtle text-xs">→ Acting:</span>
                        <Badge variant="info">{role ? role.name : 'Unknown Role'}</Badge>
                      </div>
                      <p className="text-xs text-text-muted mt-1.5 font-mono">
                        Valid: {item.start_date} to {item.end_date}
                      </p>
                    </div>
                    <Badge variant={item.status === 'Active' ? 'success' : 'neutral'}>
                      {item.status}
                    </Badge>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Schedule Delegation Form */}
        <form onSubmit={handleSubmitDelegation} className="lg:col-span-4 bg-surface border border-border-color/30 rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="text-lg font-bold text-text">Schedule Acting Proxy</h2>
          
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-text-muted">Target Employee</label>
            <select
              value={employeeId}
              onChange={e => setEmployeeId(e.target.value)}
              className="bg-surface-2 border border-border-color/30 text-text text-sm rounded-xl p-2.5 outline-none focus:border-accent"
              required
            >
              {employees.map(e => (
                <option key={e.employee_id} value={e.employee_id}>
                  {e.first_name} {e.last_name} ({e.employee_no})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-text-muted">Acting Proxy Role</label>
            <select
              value={actingRoleId}
              onChange={e => setActingRoleId(e.target.value)}
              className="bg-surface-2 border border-border-color/30 text-text text-sm rounded-xl p-2.5 outline-none focus:border-accent"
              required
            >
              {roles.map(r => (
                <option key={r.role_id} value={r.role_id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Schedule Start Date"
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            required
          />

          <Input
            label="Schedule End Date"
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            required
          />

          <Button type="submit" variant="primary">
            Activate Delegation Schedule
          </Button>
        </form>
      </div>
    </div>
  )
}
