'use client'

import * as React from 'react'
import { GitBranch, ShieldAlert, User, Users, ChevronRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import type { EmployeeWithDetails } from '../employees/page'

interface HierarchyClientProps {
  employees: EmployeeWithDetails[]
}

interface TreeNode {
  employee: EmployeeWithDetails
  children: TreeNode[]
}

export function HierarchyClient({ employees }: HierarchyClientProps) {
  // Build tree mapping from flat array
  const { roots, hasCircular } = React.useMemo(() => {
    const employeeMap = new Map<string, EmployeeWithDetails>()
    employees.forEach(emp => {
      employeeMap.set(emp.employee_id, emp)
    })

    const childrenMap = new Map<string, string[]>()
    const hasManagerList = new Set<string>()

    employees.forEach(emp => {
      const managerId = emp.active_relationship?.manager_id
      if (managerId) {
        hasManagerList.add(emp.employee_id)
        const current = childrenMap.get(managerId) || []
        current.push(emp.employee_id)
        childrenMap.set(managerId, current)
      }
    })

    // Roots are employees who do not report to anyone (manager_id is null or manager is not in active employees)
    const rootEmployees = employees.filter(emp => {
      const managerId = emp.active_relationship?.manager_id
      return !managerId || !employeeMap.has(managerId)
    })

    const visited = new Set<string>()
    let detectedCircular = false

    const buildTree = (emp: EmployeeWithDetails): TreeNode => {
      if (visited.has(emp.employee_id)) {
        detectedCircular = true
        return { employee: emp, children: [] }
      }
      visited.add(emp.employee_id)

      const childIds = childrenMap.get(emp.employee_id) || []
      const children = childIds
        .map(id => employeeMap.get(id))
        .filter((c): c is EmployeeWithDetails => !!c)
        .map(c => buildTree(c))

      return { employee: emp, children }
    }

    const rootsTree = rootEmployees.map(r => buildTree(r))

    // Check if there are any orphaned cycles (visited does not contain all employees who report to someone)
    const activeWithManager = employees.filter(e => hasManagerList.has(e.employee_id))
    const missingVisited = activeWithManager.some(e => !visited.has(e.employee_id))

    return {
      roots: rootsTree,
      hasCircular: detectedCircular || missingVisited
    }
  }, [employees])

  return (
    <div className="flex flex-col gap-6 select-none animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text tracking-tight mb-1 select-text">
            Organizational Reporting Structure
          </h1>
          <p className="text-sm text-text-subtle select-text">
            Visual tree graph of reporting relationships and structural chain of command.
          </p>
        </div>

        <Link href="/dashboard/org/employees" passHref>
          <Button variant="outline" className="gap-2 h-10 min-h-10 cursor-pointer">
            <Users size={16} />
            <span>Employee Directory</span>
          </Button>
        </Link>
      </div>

      {hasCircular && (
        <Alert variant="danger" title="Loop Detected">
          <div className="flex items-center gap-2 text-xs">
            <ShieldAlert size={16} />
            <span>
              A circular reporting reference exists in the employee relationships database. Triggers prevent new circular writes, but active records should be audited.
            </span>
          </div>
        </Alert>
      )}

      {/* Tree Visualization Container */}
      <Card className="border border-border-color bg-surface shadow-sm">
        <CardContent className="p-6 overflow-x-auto select-text">
          {roots.length === 0 ? (
            <div className="text-center p-8 text-xs text-text-muted flex flex-col items-center justify-center gap-1.5 select-none">
              <GitBranch size={22} className="text-text-subtle" />
              <span>No reporting relationships mapped.</span>
            </div>
          ) : (
            <div className="flex flex-col gap-6 min-w-[600px] text-xs">
              {roots.map(rootNode => (
                <RenderTreeNode key={rootNode.employee.employee_id} node={rootNode} level={0} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function RenderTreeNode({ node, level }: { node: TreeNode; level: number }) {
  const [isExpanded, setIsExpanded] = React.useState(true)
  const hasChildren = node.children.length > 0

  return (
    <div className="flex flex-col gap-2 relative pl-4 border-l border-border-color/60 ml-2">
      
      {/* Node Element Card */}
      <div className="flex items-center gap-3 bg-surface-2 border border-border-color rounded-lg px-4 py-3 max-w-sm shadow-xs hover:border-accent/40 transition-colors">
        <div className="bg-accent/10 p-1.5 rounded-lg text-accent shrink-0">
          <User size={15} />
        </div>
        
        <div className="flex flex-col flex-1 min-w-0">
          <span className="font-bold text-text truncate">
            {node.employee.first_name} {node.employee.last_name}
          </span>
          <span className="text-[10px] text-text-subtle font-mono truncate">
            {node.employee.employee_no} • {node.employee.active_assignment?.employment_type || 'Staff'}
          </span>
        </div>

        {hasChildren && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 hover:bg-surface-3 rounded text-text-subtle transition-transform cursor-pointer"
            style={{ transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)' }}
          >
            <ChevronRight size={14} />
          </button>
        )}
      </div>

      {/* Recursive Children Rendering */}
      {hasChildren && isExpanded && (
        <div className="flex flex-col gap-3 mt-1.5">
          {node.children.map(child => (
            <RenderTreeNode key={child.employee.employee_id} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  )
}
