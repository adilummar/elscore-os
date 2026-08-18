'use client'

import * as React from 'react'
import { ClipboardList, Plus, Clock, CheckCircle2, XCircle, Send } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'

interface CounsellorRequest {
  id: string
  request_type: 'Leave Request' | 'Lead Reassignment Request' | 'Admission Correction Request' | 'Technical Support Request' | 'Manager Approval Request'
  subject: string
  details: string
  status: 'Pending' | 'Approved' | 'Rejected'
  submitted_at: string
  manager_remarks?: string
}

export default function CounsellorRequestsPage() {
  const toast = useToast()
  const [requests, setRequests] = React.useState<CounsellorRequest[]>([
    {
      id: 'REQ-101',
      request_type: 'Lead Reassignment Request',
      subject: 'Reassign uncontacted lead LD-48201',
      details: 'Client is out of coverage zone for current territory assignment.',
      status: 'Pending',
      submitted_at: new Date().toISOString()
    },
    {
      id: 'REQ-100',
      request_type: 'Admission Correction Request',
      subject: 'Correct total hours for ADM-92014',
      details: 'Customer purchased 20 hours combo package instead of 10 standard.',
      status: 'Approved',
      submitted_at: new Date(Date.now() - 86400000).toISOString(),
      manager_remarks: 'Verified invoice #INV-2901. Hours updated to 20.'
    }
  ])

  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [requestType, setRequestType] = React.useState<CounsellorRequest['request_type']>('Lead Reassignment Request')
  const [subject, setSubject] = React.useState('')
  const [details, setDetails] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim() || !details.trim()) {
      toast.error('Missing Information', 'Please provide a request subject and detailed explanation.')
      return
    }

    setIsSubmitting(true)
    setTimeout(() => {
      const newReq: CounsellorRequest = {
        id: `REQ-${Math.floor(100 + Math.random() * 900)}`,
        request_type: requestType,
        subject: subject.trim(),
        details: details.trim(),
        status: 'Pending',
        submitted_at: new Date().toISOString()
      }
      setRequests([newReq, ...requests])
      setIsSubmitting(false)
      setIsModalOpen(false)
      setSubject('')
      setDetails('')
      toast.success('Request Submitted', 'Your request has been routed to your Sales Manager for review.')
    }, 400)
  }

  const getStatusBadge = (status: CounsellorRequest['status']) => {
    switch (status) {
      case 'Approved': return <Badge variant="success"><CheckCircle2 size={12} className="mr-1" /> Approved</Badge>
      case 'Rejected': return <Badge variant="danger"><XCircle size={12} className="mr-1" /> Rejected</Badge>
      default: return <Badge variant="warning"><Clock size={12} className="mr-1" /> Pending</Badge>
    }
  }

  return (
    <div className="flex flex-col gap-6 text-white pb-10 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-text tracking-tight flex items-center gap-2">
            <ClipboardList className="text-accent" size={24} />
            <span>My Operations Requests</span>
          </h1>
          <p className="text-sm text-text-muted">Submit operational, leave, or reassignment requests directly to sales management.</p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5 font-bold">
          <Plus size={16} />
          <span>New Request</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {requests.map(req => (
          <Card key={req.id} className="border-border-color/30 bg-surface/40 backdrop-blur-sm">
            <CardContent className="p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-accent font-bold">{req.id}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-surface-2 text-text font-semibold">{req.request_type}</span>
                </div>
                {getStatusBadge(req.status)}
              </div>
              <h3 className="text-sm font-bold text-text">{req.subject}</h3>
              <p className="text-xs text-text-muted">{req.details}</p>
              {req.manager_remarks && (
                <div className="mt-2 p-2.5 rounded-lg bg-surface-3 border border-border-color/30 text-xs text-text">
                  <span className="font-bold text-accent">Manager Remarks: </span>{req.manager_remarks}
                </div>
              )}
              <span className="text-[10px] text-text-subtle mt-1">Submitted: {new Date(req.submitted_at).toLocaleString()}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Submit Manager Request">
        <form onSubmit={handleSubmitRequest} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-bold text-text block mb-1">Request Type</label>
            <select
              value={requestType}
              onChange={e => setRequestType(e.target.value as any)}
              className="w-full bg-surface-2 border border-border-color/30 rounded-lg p-2 text-xs text-text outline-none focus:border-accent"
            >
              <option value="Leave Request">Leave Request</option>
              <option value="Lead Reassignment Request">Lead Reassignment Request</option>
              <option value="Admission Correction Request">Admission Correction Request</option>
              <option value="Technical Support Request">Technical Support Request</option>
              <option value="Manager Approval Request">Manager Approval Request</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-text block mb-1">Subject</label>
            <input
              type="text"
              placeholder="Brief summary of request..."
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full bg-surface-2 border border-border-color/30 rounded-lg p-2 text-xs text-text outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-text block mb-1">Detailed Explanation</label>
            <textarea
              rows={4}
              placeholder="Provide background context, lead IDs, or justification..."
              value={details}
              onChange={e => setDetails(e.target.value)}
              className="w-full bg-surface-2 border border-border-color/30 rounded-lg p-2 text-xs text-text outline-none focus:border-accent resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border-color/30">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={isSubmitting} className="flex items-center gap-1.5">
              <Send size={14} />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Request'}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
