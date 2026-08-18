'use client'

import * as React from 'react'
import { Plus, Search, Trash2, Settings, Sun, Moon, ArrowRight, Mail, Phone } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Badge } from '@/components/ui/Badge'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card'
import { Alert } from '@/components/ui/Alert'
import { Avatar } from '@/components/ui/Avatar'
import { Divider } from '@/components/ui/Divider'
import { Tooltip } from '@/components/ui/Tooltip'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { Drawer } from '@/components/ui/Drawer'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { useTheme } from '@/hooks/useTheme'

// Mock Data structure for DataTable preview
interface MockLead {
  id: string
  name: string
  email: string
  source: string
  status: 'Qualified' | 'Non-Qualified' | 'Demo Booked' | 'Demo Rescheduled' | 'Demo Attended' | 'Interested' | 'Not Interested' | 'Nurture' | 'Enrolled' | 'Lost' | 'Junk'
  priority: 'high' | 'medium' | 'low'
}

const mockLeads: MockLead[] = [
  { id: 'LD-001', name: 'Alok Mishra', email: 'alok@gmail.com', source: 'Facebook', status: 'Qualified', priority: 'high' },
  { id: 'LD-002', name: 'Supriya Sen', email: 'supriya@yahoo.com', source: 'Google Ads', status: 'Qualified', priority: 'medium' },
  { id: 'LD-003', name: 'Rahul Varma', email: 'rahul@outlook.com', source: 'Referral', status: 'Demo Booked', priority: 'low' },
  { id: 'LD-004', name: 'Nisha Pillai', email: 'nisha@gmail.com', source: 'Instagram', status: 'Nurture', priority: 'low' },
  { id: 'LD-005', name: 'Aditya Das', email: 'aditya@gmail.com', source: 'Direct', status: 'Qualified', priority: 'high' },
  { id: 'LD-006', name: 'Rohit Sharma', email: 'rohit@gmail.com', source: 'Facebook', status: 'Demo Rescheduled', priority: 'medium' },
  { id: 'LD-007', name: 'Karan Malhotra', email: 'karan@yahoo.com', source: 'Google Ads', status: 'Lost', priority: 'low' }
]

export default function UIPreviewPage() {
  const { theme, toggleTheme } = useTheme()
  const [loadingStates, setLoadingStates] = React.useState<Record<string, boolean>>({})
  const [searchText, setSearchText] = React.useState('')
  const [isAlertVisible, setIsAlertVisible] = React.useState(true)

  // Overlay state triggers
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [isRightDrawerOpen, setIsRightDrawerOpen] = React.useState(false)
  const [isFullscreenDrawerOpen, setIsFullscreenDrawerOpen] = React.useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)

  const simulateLoading = (id: string) => {
    setLoadingStates(prev => ({ ...prev, [id]: true }))
    setTimeout(() => {
      setLoadingStates(prev => ({ ...prev, [id]: false }))
    }, 2000)
  }

  // DataTable columns config
  const tableColumns: Column<MockLead>[] = [
    { key: 'id', label: 'Lead ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'source', label: 'Source', sortable: true },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val: string) => {
        const variant =
          val === 'Qualified' || val === 'Demo Attended' || val === 'Interested' || val === 'Enrolled' ? 'success' :
          val === 'Demo Booked' ? 'info' :
          val === 'Demo Rescheduled' || val === 'Nurture' ? 'warning' :
          val === 'Non-Qualified' ? 'danger' : 'neutral'
        return <Badge variant={variant}>{val}</Badge>
      }
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (val: string) => {
        const variant =
          val === 'high' ? 'danger' :
          val === 'medium' ? 'warning' : 'neutral'
        return <Badge variant={variant} outline>{val}</Badge>
      }
    }
  ]

  return (
    <div className="min-h-screen bg-bg text-text p-8 transition-colors duration-200">
      {/* Header Panel */}
      <header className="max-w-6xl mx-auto mb-10 pb-6 border-b border-border-color flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text mb-2">
            El Score OS UI Component Library
          </h1>
          <p className="text-sm text-text-muted">
            Previewing individual components for design compliance and accessibility.
          </p>
        </div>
        
        {/* Theme Switcher Toggle */}
        <Button
          variant="secondary"
          onClick={toggleTheme}
          className="flex items-center gap-2 select-none"
        >
          {theme === 'dark' ? (
            <>
              <Sun size={18} className="text-warning" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon size={18} className="text-accent" />
              <span>Dark Mode</span>
            </>
          )}
        </Button>
      </header>

      <main className="max-w-6xl mx-auto flex flex-col gap-10">
        
        {/* 1. Button Component */}
        <section className="bg-surface border border-border-color rounded-xl p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-text mb-1">
              Button Component
            </h2>
            <p className="text-sm text-text-muted">
              Fully typed, responsive interactive triggers supporting 5 variants, 3 sizes, loading indicators, and active animations.
            </p>
          </div>

          <div className="flex flex-col gap-8">
            {/* Variants */}
            <div>
              <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4">
                1. Variants
              </h3>
              <div className="flex flex-wrap items-center gap-4">
                <Button variant="primary">Primary Button</Button>
                <Button variant="secondary">Secondary Button</Button>
                <Button variant="outline">Outline Button</Button>
                <Button variant="ghost">Ghost Button</Button>
                <Button variant="danger">Danger Button</Button>
              </div>
            </div>

            {/* Sizes */}
            <div>
              <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4">
                2. Sizes
              </h3>
              <div className="flex flex-wrap items-end gap-4">
                <Button variant="primary" size="sm">Small (32px)</Button>
                <Button variant="primary" size="md">Medium (44px - Default)</Button>
                <Button variant="primary" size="lg">Large (52px)</Button>
              </div>
            </div>

            {/* States */}
            <div>
              <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4">
                3. States (Disabled / Loading / Interactive)
              </h3>
              <div className="flex flex-wrap items-center gap-4">
                <Button variant="primary" disabled>
                  Disabled Primary
                </Button>
                <Button variant="secondary" disabled>
                  Disabled Secondary
                </Button>
                <Button variant="primary" isLoading>
                  Loading State
                </Button>
                <Button
                  variant="primary"
                  isLoading={loadingStates['interactive-btn']}
                  onClick={() => simulateLoading('interactive-btn')}
                >
                  {loadingStates['interactive-btn'] ? 'Saving changes...' : 'Click to Simulate Load'}
                </Button>
              </div>
            </div>

            {/* Icons */}
            <div>
              <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4">
                4. Icon Support
              </h3>
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-4">
                  <Button variant="primary" className="gap-2">
                    <Plus size={18} />
                    <span>Create Lead</span>
                  </Button>
                  <Button variant="secondary" className="gap-2">
                    <span>Manage Settings</span>
                    <Settings size={18} />
                  </Button>
                  <Button variant="danger" className="gap-2">
                    <Trash2 size={18} />
                    <span>Delete Record</span>
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <span>Next Steps</span>
                    <ArrowRight size={18} />
                  </Button>
                </div>
                
                <div className="flex flex-wrap items-center gap-4">
                  <Button variant="primary" size="sm" isIconOnly aria-label="Add item">
                    <Plus size={18} />
                  </Button>
                  <Button variant="secondary" size="md" isIconOnly aria-label="Search items">
                    <Search size={18} />
                  </Button>
                  <Button variant="danger" size="lg" isIconOnly aria-label="Delete item">
                    <Trash2 size={18} />
                  </Button>
                  <Button variant="outline" size="md" isIconOnly isLoading aria-label="Loading search">
                    <Search size={18} />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Input System Component */}
        <section className="bg-surface border border-border-color rounded-xl p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-text mb-1">
              Input System Components
            </h2>
            <p className="text-sm text-text-muted">
              Sleek input elements and controls mapped to design system variables supporting labels, error feedback, suffixes/prefixes, clear parameters, and password toggles.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column: Standard Types */}
            <div className="flex flex-col gap-6">
              <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-border-color pb-2">
                Standard Input Types
              </h3>
              <Input
                label="Full Name"
                placeholder="John Doe"
                required
                helperText="Enter your official registered name."
              />
              <Input
                label="Email Address"
                type="email"
                placeholder="john@elscore.com"
                required
                leftIcon={<Mail size={18} />}
              />
              <Input
                label="Security Password"
                type="password"
                placeholder="••••••••"
                required
                helperText="At least 8 characters long."
              />
              <Input
                label="WhatsApp Number"
                type="tel"
                placeholder="+91 98765 43210"
                leftIcon={<Phone size={18} />}
              />
            </div>

            {/* Right Column: Numeric, Special states, Textarea */}
            <div className="flex flex-col gap-6">
              <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-border-color pb-2">
                Specialized States & Textareas
              </h3>
              <Input
                label="Filter Search"
                type="search"
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                placeholder="Search by name, ID, or course..."
                onClear={() => setSearchText('')}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Class Count"
                  type="number"
                  placeholder="10"
                  min={0}
                />
                <Input
                  label="Hourly Rate"
                  type="number"
                  placeholder="850"
                  prefix="₹"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Error State"
                  placeholder="Invalid data"
                  error="Invalid code format."
                />
                <Input
                  label="Loading State"
                  placeholder="Checking..."
                  isLoading
                />
                <Input
                  label="Disabled Input"
                  value="SYSTEM_AUTO_ID"
                  disabled
                />
              </div>
              <Textarea
                label="Admission Remarks"
                placeholder="Add special coordinator instructions or student preferences..."
                helperText="Optional feedback remarks."
              />
            </div>
          </div>
        </section>

        {/* 3. Modal and Drawer Overlays */}
        <section className="bg-surface border border-border-color rounded-xl p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-text mb-1">
              Modals & Drawers Overlays
            </h2>
            <p className="text-sm text-text-muted">
              Slide-overs, confirmation models, and fullscreen transitions conforming to global transition curves (150-250ms), and click-dismiss handles.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            {/* Modal Triggers */}
            <Button variant="primary" onClick={() => setIsModalOpen(true)}>
              Open Centered Modal
            </Button>
            <Button variant="outline" onClick={() => setIsRightDrawerOpen(true)}>
              Open Right Drawer
            </Button>
            <Button variant="outline" onClick={() => setIsFullscreenDrawerOpen(true)}>
              Open Fullscreen Drawer
            </Button>
            <Button variant="secondary" onClick={() => setIsConfirmOpen(true)}>
              Confirmation Dialog
            </Button>
            <Button variant="danger" onClick={() => setIsDeleteOpen(true)}>
              Delete Confirmation
            </Button>
          </div>

          {/* Centered Modal Instance */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="System Configuration"
            description="Adjust global limits and system credentials overrides."
            footer={
              <>
                <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button variant="primary" size="sm" onClick={() => setIsModalOpen(false)}>Save Settings</Button>
              </>
            }
          >
            <div className="flex flex-col gap-4">
              <p className="text-sm text-text-muted">Configure currency parameters and RLS settings directly below:</p>
              <Input label="Default Currency" placeholder="INR" />
              <Input label="Session Expiry (hours)" type="number" placeholder="24" />
            </div>
          </Modal>

          {/* Right Drawer Instance */}
          <Drawer
            isOpen={isRightDrawerOpen}
            onClose={() => setIsRightDrawerOpen(false)}
            title="Coordinator Assignment"
            description="Assign staff resources to active admissions."
            footer={
              <>
                <Button variant="ghost" size="sm" onClick={() => setIsRightDrawerOpen(false)}>Cancel</Button>
                <Button variant="primary" size="sm" onClick={() => setIsRightDrawerOpen(false)}>Save Assignments</Button>
              </>
            }
          >
            <div className="flex flex-col gap-4">
              <p className="text-sm text-text-muted">Select coordinator staff and add notes:</p>
              <Input label="Selected Coordinator" placeholder="Esha Varma" />
              <Textarea label="Assignment Guidelines" placeholder="Enter custom focus fields..." />
            </div>
          </Drawer>

          {/* Fullscreen Drawer Instance */}
          <Drawer
            isOpen={isFullscreenDrawerOpen}
            onClose={() => setIsFullscreenDrawerOpen(false)}
            variant="fullscreen"
            title="Fullscreen Analytics View"
            description="Complete audit trails and metrics breakdowns across all system entries."
            footer={
              <Button variant="primary" size="sm" onClick={() => setIsFullscreenDrawerOpen(false)}>Close View</Button>
            }
          >
            <div className="flex flex-col gap-4">
              <h3 className="text-base font-bold text-text">Global Metrics Audit</h3>
              <p className="text-sm text-text-muted leading-relaxed">Here we display detailed full screen records, query charts, and analytical sheets.</p>
              <div className="h-64 border border-dashed border-border-color rounded-xl flex items-center justify-center bg-surface-2 text-text-subtle text-xs">
                Analytics Graph Placeholder (Render full metrics grids here)
              </div>
            </div>
          </Drawer>

          {/* Confirmation Dialog */}
          <ConfirmDialog
            isOpen={isConfirmOpen}
            onClose={() => setIsConfirmOpen(false)}
            onConfirm={() => setIsConfirmOpen(false)}
            title="Archive Admission Profile"
            description="Are you sure you want to archive this profile? This will hide it from the active lead registry list."
            confirmLabel="Archive"
          />

          {/* Delete Dialog */}
          <ConfirmDialog
            isOpen={isDeleteOpen}
            onClose={() => setIsDeleteOpen(false)}
            onConfirm={() => setIsDeleteOpen(false)}
            title="Delete Record Permanently"
            description="This operation is irreversible. All related tutor scheduling database keys will be permanently deleted."
            confirmLabel="Delete"
            variant="danger"
          />
        </section>

        {/* 4. DataTable Component */}
        <section className="bg-surface border border-border-color rounded-xl p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-text mb-1">
              DataTable Grid Component
            </h2>
            <p className="text-sm text-text-muted">
              Fully responsive table supporting pagination controls, dynamic search, multi-column sorting, column hides, bulk checklists, and CSV exporting.
            </p>
          </div>

          <DataTable
            columns={tableColumns}
            data={mockLeads}
            uniqueKey="id"
            onRowClick={(row) => alert(`Selected Row Details: ${row.name} (${row.email})`)}
            filterOptions={[
              {
                key: 'source',
                label: 'Source',
                options: [
                  { value: 'Facebook', label: 'Facebook' },
                  { value: 'Google Ads', label: 'Google Ads' },
                  { value: 'Referral', label: 'Referral' },
                  { value: 'Instagram', label: 'Instagram' },
                  { value: 'Direct', label: 'Direct' }
                ]
              },
              {
                key: 'priority',
                label: 'Priority',
                options: [
                  { value: 'high', label: 'High' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'low', label: 'Low' }
                ]
              }
            ]}
          />
        </section>

        {/* 5. Badges, Alerts, Tooltips, Skeletons, Avatars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column: Badges, Alerts, Avatars, Tooltips */}
          <div className="flex flex-col gap-8">
            
            {/* Badges Display */}
            <section className="bg-surface border border-border-color rounded-xl p-8 shadow-sm">
              <h3 className="text-sm font-bold text-text mb-4 uppercase tracking-wider border-b border-border-color pb-2">
                Status Badges
              </h3>
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="neutral">Draft</Badge>
                  <Badge variant="success">Completed</Badge>
                  <Badge variant="warning">Pending</Badge>
                  <Badge variant="danger">Overdue</Badge>
                  <Badge variant="info">Info State</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="neutral" outline>Draft</Badge>
                  <Badge variant="success" outline>Completed</Badge>
                  <Badge variant="warning" outline>Pending</Badge>
                  <Badge variant="danger" outline>Overdue</Badge>
                  <Badge variant="info" outline>Info State</Badge>
                </div>
              </div>
            </section>

            {/* Alert Display */}
            <section className="bg-surface border border-border-color rounded-xl p-8 shadow-sm">
              <h3 className="text-sm font-bold text-text mb-4 uppercase tracking-wider border-b border-border-color pb-2 flex items-center justify-between">
                <span>Alert Banners</span>
                {!isAlertVisible && (
                  <Button variant="ghost" size="sm" className="h-6 px-2 min-h-6 text-xs" onClick={() => setIsAlertVisible(true)}>
                    Reset Alert
                  </Button>
                )}
              </h3>
              <div className="flex flex-col gap-4">
                {isAlertVisible && (
                  <Alert variant="info" title="Updates Pending" onClose={() => setIsAlertVisible(false)}>
                    New student records have been uploaded. Please assign coordinators.
                  </Alert>
                )}
                <Alert variant="success" title="Payment Successful">
                  Admission reference #A-2026-081 is fully settled.
                </Alert>
                <Alert variant="danger" title="Access Error" />
              </div>
            </section>

            {/* Avatars & Tooltips */}
            <section className="bg-surface border border-border-color rounded-xl p-8 shadow-sm">
              <h3 className="text-sm font-bold text-text mb-4 uppercase tracking-wider border-b border-border-color pb-2">
                Avatars & Tooltips
              </h3>
              <div className="flex flex-wrap items-center gap-8">
                {/* Avatars */}
                <div className="flex items-end gap-3.5">
                  <Avatar initials="JD" alt="John Doe" size="sm" />
                  <Avatar initials="SK" alt="Sidharth K" size="md" />
                  <Avatar initials="EA" alt="Coordinator" size="lg" />
                  <Avatar initials="AD" alt="Admin" size="xl" />
                </div>
                
                <Divider orientation="vertical" className="h-10" />

                {/* Tooltips */}
                <div className="flex flex-wrap gap-4">
                  <Tooltip content="Main dashboard settings" position="top">
                    <Button variant="outline" size="sm">Hover Top</Button>
                  </Tooltip>
                  <Tooltip content="Destructive delete action" position="bottom">
                    <Button variant="danger" size="sm">Hover Bottom</Button>
                  </Tooltip>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Cards, Divider, Skeleton, EmptyState */}
          <div className="flex flex-col gap-8">
            
            {/* Card & Divider */}
            <section className="bg-surface border border-border-color rounded-xl p-8 shadow-sm">
              <h3 className="text-sm font-bold text-text mb-4 uppercase tracking-wider border-b border-border-color pb-2">
                Card & Divider components
              </h3>
              <Card>
                <CardHeader>
                  <CardTitle>Academic OS Setup</CardTitle>
                  <CardDescription>Configure basic tutor and attendance registry parameters.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-1.5 text-text-muted">
                    <p>Assign classes, check attendance ratios, and calculate monthly class metrics.</p>
                    <Divider label="Security Level" className="my-3" />
                    <p className="text-xs text-text-subtle">Authorized administrator credentials required for changes.</p>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="ghost" size="sm">Cancel</Button>
                  <Button variant="primary" size="sm">Save Changes</Button>
                </CardFooter>
              </Card>
            </section>

            {/* Skeletons Loader */}
            <section className="bg-surface border border-border-color rounded-xl p-8 shadow-sm">
              <h3 className="text-sm font-bold text-text mb-4 uppercase tracking-wider border-b border-border-color pb-2">
                Loading Skeletons
              </h3>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <Skeleton variant="circular" className="h-10 w-10" />
                  <div className="flex-1 flex flex-col gap-2">
                    <Skeleton variant="text" className="h-3 w-1/3" />
                    <Skeleton variant="text" className="h-3 w-1/2" />
                  </div>
                </div>
                <Skeleton variant="rectangular" className="h-16 w-full" />
              </div>
            </section>

            {/* Empty State */}
            <section className="bg-surface border border-border-color rounded-xl p-8 shadow-sm">
              <h3 className="text-sm font-bold text-text mb-4 uppercase tracking-wider border-b border-border-color pb-2">
                Empty State
              </h3>
              <EmptyState
                title="No admissions registered yet"
                description="Once a lead completes the payment step, their admission profile will populate here."
                actionLabel="Create Admission"
                onActionClick={() => alert('Redirect to admission flow')}
              />
            </section>

          </div>

        </div>

      </main>
    </div>
  )
}
