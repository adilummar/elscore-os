'use client'

import * as React from 'react'
import { getApprovalsAction, processApprovalStepAction, submitHierarchicalApprovalAction } from '../actions'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export default function ApprovalsPage() {
  const [approvals, setApprovals] = React.useState<any[]>([])
  const [history, setHistory] = React.useState<any[]>([])
  const [employeeId, setEmployeeId] = React.useState('')
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [success, setSuccess] = React.useState('')

  // Form states to submit test approval request
  const [testType, setTestType] = React.useState('Task')
  const [testEntityId, setTestEntityId] = React.useState('')
  const [testLevels, setTestLevels] = React.useState(1)

  const loadData = async () => {
    setLoading(true)
    setError('')
    const res = await getApprovalsAction()
    if (res.success && res.data) {
      setApprovals(res.data.active || [])
      setHistory(res.data.history || [])
      setEmployeeId(res.data.employeeId || '')
    } else {
      setError(res.error || 'Failed to load approvals.')
    }
    setLoading(false)
  }

  React.useEffect(() => {
    loadData()
  }, [])

  const handleProcessStep = async (approvalId: string, action: 'Approve' | 'Reject' | 'Return' | 'Cancel') => {
    setError('')
    setSuccess('')
    const remarks = prompt(`Enter optional remarks/feedback for ${action}:`)
    if (remarks === null) return // cancelled prompt

    const res = await processApprovalStepAction(approvalId, action, remarks || undefined)
    if (res.success) {
      setSuccess(`Workflow step processed: ${action} committed successfully.`)
      loadData()
    } else {
      setError(res.error || `Failed to process step action ${action}.`)
    }
  }

  const handleSubmitTestApproval = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!testEntityId) {
      setError('Please provide a unique target Entity UUID.')
      return
    }

    const res = await submitHierarchicalApprovalAction(testType, testEntityId, Number(testLevels))
    if (res.success) {
      setSuccess(`Test approvals workflow submitted successfully for ${testType} (${testEntityId}).`)
      setTestEntityId('')
      loadData()
    } else {
      setError(res.error || 'Failed to submit test approvals.')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-text-muted">
        Loading operational approvals queue...
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 max-w-5xl animate-fade-in text-white p-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Approvals Control Center</h1>
        <p className="text-sm text-text-muted">Manage multi-level hierarchical workflow approvals, view history, and test routes.</p>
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
        {/* Approvals Inbox */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-surface border border-border-color/30 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-text mb-4">Active Approvals Inbox</h2>
            {approvals.length === 0 ? (
              <p className="text-xs text-text-subtle py-6 text-center">No pending approvals found in your inbox.</p>
            ) : (
              <div className="flex flex-col gap-4">
                {approvals.map(app => {
                  const isApprover = app.current_approver_id === employeeId
                  return (
                    <div key={app.approval_id} className="p-4 bg-surface-2 border border-border-color/30 rounded-xl flex flex-col gap-3">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-text-muted">{app.entity_type} ID:</span>
                            <span className="text-xs text-sky-400 font-mono">{app.entity_id}</span>
                          </div>
                          <p className="text-xs text-text-muted mt-1">Submitted By: <span className="font-mono text-text">{app.submitted_by}</span></p>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          <Badge variant={app.status === 'Submitted' ? 'info' : 'warning'}>{app.status}</Badge>
                          <span className="text-[10px] text-text-subtle font-mono">Level {app.current_level} / {app.max_levels}</span>
                        </div>
                      </div>

                      {isApprover ? (
                        <div className="flex gap-2 border-t border-border-color/30 pt-3 mt-1">
                          <Button variant="primary" size="sm" onClick={() => handleProcessStep(app.approval_id, 'Approve')}>
                            Approve
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleProcessStep(app.approval_id, 'Reject')}>
                            Reject
                          </Button>
                          <Button variant="ghost" size="sm" className="text-amber-400 hover:text-amber-300" onClick={() => handleProcessStep(app.approval_id, 'Return')}>
                            Return
                          </Button>
                        </div>
                      ) : (
                        <p className="text-[11px] text-text-subtle italic mt-1">
                          Current Approver: <span className="font-mono text-text-muted">{app.current_approver_id || 'System'}</span>
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* History */}
          <div className="bg-surface border border-border-color/30 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-text mb-4">Approval Action History</h2>
            {history.length === 0 ? (
              <p className="text-xs text-text-subtle text-center py-6">No historical approval actions recorded.</p>
            ) : (
              <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-2">
                {history.map(h => (
                  <div key={h.history_id} className="p-3 bg-surface-3 border border-slate-900 rounded-xl flex justify-between items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="neutral">{h.action}</Badge>
                        <span className="text-xs text-text font-semibold">{h.remarks || 'No remarks'}</span>
                      </div>
                      <p className="text-[10px] text-text-subtle font-mono mt-1">Performer: {h.approver_id} | Level {h.level}</p>
                    </div>
                    <span className="text-[10px] text-text-subtle font-mono">{new Date(h.created_at).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit Test Request Form */}
        <form onSubmit={handleSubmitTestApproval} className="lg:col-span-4 bg-surface border border-border-color/30 rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="text-lg font-bold text-text">Test Approval Route</h2>
          <p className="text-xs text-text-muted">Initiate a mock hierarchical workflow approval routing based on your supervisor reporting managers.</p>
          
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-text-muted">Entity Type</label>
            <select
              value={testType}
              onChange={e => setTestType(e.target.value)}
              className="bg-surface-2 border border-border-color/30 text-text text-sm rounded-xl p-2.5 outline-none focus:border-accent"
            >
              <option value="Task">Task</option>
              <option value="Leave">Leave Request</option>
              <option value="Lead">Lead Discount</option>
            </select>
          </div>

          <Input
            label="Entity Target UUID"
            placeholder="Unique UUID string..."
            value={testEntityId}
            onChange={e => setTestEntityId(e.target.value)}
            required
          />

          <Input
            label="Hierarchy Levels Depth"
            type="number"
            min="1"
            max="5"
            value={testLevels}
            onChange={e => setTestLevels(Number(e.target.value))}
            required
          />

          <Button type="submit" variant="primary">
            Submit Test Approval
          </Button>
        </form>
      </div>
    </div>
  )
}
