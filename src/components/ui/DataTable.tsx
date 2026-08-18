'use client'

import * as React from 'react'
import { ArrowUpDown, ChevronLeft, ChevronRight, Download, Grid3X3 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './Button'
import { Input } from './Input'
import { Skeleton } from './Skeleton'
import { EmptyState } from './EmptyState'
import { Checkbox } from './Checkbox'
import { Drawer } from './Drawer'
import { Tooltip } from './Tooltip'

export interface Column<T> {
  key: keyof T | string
  label: string
  sortable?: boolean
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render?: (value: any, item: T) => React.ReactNode
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  uniqueKey: keyof T
  isLoading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  filterOptions?: {
    key: keyof T | string
    label: string
    options: { value: string; label: string }[]
  }[]
  onRowClick?: (row: T) => void
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSelectionChange?: (selectedKeys: Set<any>) => void
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  uniqueKey,
  isLoading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search filters or create a new entry.',
  filterOptions = [],
  onRowClick,
  onSelectionChange
}: DataTableProps<T>) {
  // ── States ───────────────────────────────────────────────────────
  const [searchText, setSearchText] = React.useState('')
  const [selectedFilters, setSelectedFilters] = React.useState<Record<string, string>>({})
  const [sortColumn, setSortColumn] = React.useState<string | null>(null)
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc'>('asc')
  
  // Pagination
  const [currentPage, setCurrentPage] = React.useState(1)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)

  // Selection
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedKeys, setSelectedKeys] = React.useState<Set<any>>(new Set())

  // Column Visibility
  const [visibleColumns, setVisibleColumns] = React.useState<Set<string>>(
    new Set(columns.map(c => c.key as string))
  )
  const [showVisibilityMenu, setShowVisibilityMenu] = React.useState(false)

  // Custom setter handlers that automatically reset current page
  const handleSearchChange = (value: string) => {
    setSearchText(value)
    setCurrentPage(1)
    setSelectedKeys(new Set())
    if (onSelectionChange) onSelectionChange(new Set())
  }

  const handleFilterChange = (key: string, value: string) => {
    setSelectedFilters(prev => ({
      ...prev,
      [key]: value
    }))
    setCurrentPage(1)
    setSelectedKeys(new Set())
    if (onSelectionChange) onSelectionChange(new Set())
  }

  // ── Handlers ─────────────────────────────────────────────────────
  const handleSort = (key: string) => {
    if (sortColumn === key) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortColumn(key)
      setSortDirection('asc')
    }
  }

  const handleSortKeyDown = (e: React.KeyboardEvent, key: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleSort(key)
    }
  }

  const handleSelectAll = (checked: boolean, visibleItems: T[]) => {
    let next: Set<unknown>
    if (checked) {
      const keys = visibleItems.map(item => item[uniqueKey])
      next = new Set(keys)
    } else {
      next = new Set()
    }
    setSelectedKeys(next)
    if (onSelectionChange) onSelectionChange(next)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSelectRow = (key: any, checked: boolean) => {
    const next = new Set(selectedKeys)
    if (checked) {
      next.add(key)
    } else {
      next.delete(key)
    }
    setSelectedKeys(next)
    if (onSelectionChange) onSelectionChange(next)
  }

  const toggleColumnVisibility = (key: string) => {
    const next = new Set(visibleColumns)
    if (next.has(key)) {
      if (next.size > 1) next.delete(key) // Ensure at least one column is visible
    } else {
      next.add(key)
    }
    setVisibleColumns(next)
  }

  // ── Filter and Sort Logic ────────────────────────────────────────
  // Helper: recursively collect all primitive leaf values from a nested object.
  // This enables searching nested fields like lead.parent.parent_name.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const flattenValues = (obj: any): string[] => {
    if (obj === null || obj === undefined) return []
    if (typeof obj !== 'object') return [String(obj)]
    return Object.values(obj).flatMap(v => flattenValues(v))
  }

  // Inline calculation without manual useMemo to let React Compiler optimize automatically
  const getFilteredAndSortedData = () => {
    let result = [...data]

    // 1. Search filter — supports nested objects (e.g. lead.parent.parent_name)
    if (searchText) {
      const lowerSearch = searchText.toLowerCase()
      result = result.filter(item =>
        flattenValues(item).some(
          val => val.toLowerCase().includes(lowerSearch)
        )
      )
    }

    // 2. Select Filters
    Object.entries(selectedFilters).forEach(([key, val]) => {
      if (val) {
        result = result.filter(item => String(item[key]).toLowerCase() === val.toLowerCase())
      }
    })

    // 3. Sorting
    if (sortColumn) {
      result.sort((a, b) => {
        const valA = a[sortColumn]
        const valB = b[sortColumn]
        if (valA == null) return 1
        if (valB == null) return -1

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortDirection === 'asc' ? valA - valB : valB - valA
        }

        const strA = String(valA).toLowerCase()
        const strB = String(valB).toLowerCase()
        if (strA < strB) return sortDirection === 'asc' ? -1 : 1
        if (strA > strB) return sortDirection === 'asc' ? 1 : -1
        return 0
      })
    }

    return result
  }

  const filteredAndSortedData = getFilteredAndSortedData()

  const handleExportCSV = () => {
    if (data.length === 0) return
    const headers = columns.filter(c => visibleColumns.has(c.key as string)).map(c => c.label)
    const rows = filteredAndSortedData.map(item =>
      columns
        .filter(c => visibleColumns.has(c.key as string))
        .map(c => {
          const val = item[c.key]
          return typeof val === 'object' ? JSON.stringify(val) : `"${String(val).replace(/"/g, '""')}"`
        })
    )
    
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `export_${new Date().getTime()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Pagination bounds
  const totalItems = filteredAndSortedData.length
  const totalPages = Math.ceil(totalItems / rowsPerPage) || 1
  const startIdx = (currentPage - 1) * rowsPerPage
  const paginatedData = filteredAndSortedData.slice(startIdx, startIdx + rowsPerPage)

  // Column helpers
  const activeColumns = columns.filter(c => visibleColumns.has(c.key as string))

  return (
    <div className="w-full flex flex-col gap-4">
      {/* ── Toolbar ─────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface border border-border-color p-4 rounded-lg shadow-sm">
        
        {/* Search */}
        <div className="flex-1 max-w-sm">
          <Input
            type="search"
            value={searchText}
            onChange={e => handleSearchChange(e.target.value)}
            placeholder="Quick search records..."
            onClear={() => handleSearchChange('')}
            className="min-h-10"
          />
        </div>

        {/* Filters & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Dynamic Select Filters */}
          {filterOptions.map(opt => (
            <div key={opt.key as string} className="min-w-[140px]">
              <select
                value={selectedFilters[opt.key as string] || ''}
                aria-label={`Filter by ${opt.label}`}
                onChange={e => handleFilterChange(opt.key as string, e.target.value)}
                className="w-full text-xs font-semibold py-2 px-3 bg-surface-2 border border-border-color rounded-lg text-text outline-none appearance-none cursor-pointer focus:border-accent focus:ring-1 focus:ring-accent"
              >
                <option value="">All {opt.label}</option>
                {opt.options.map(o => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {/* Column Visibility Toggle (Opens Drawer) */}
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 h-9 min-h-9"
              onClick={() => setShowVisibilityMenu(true)}
            >
              <Grid3X3 size={16} />
              <span>Columns</span>
            </Button>
            
            <Drawer
              isOpen={showVisibilityMenu}
              onClose={() => setShowVisibilityMenu(false)}
              title="Column Visibility"
              description="Configure which columns are currently displayed in the registry."
            >
              <div className="flex flex-col gap-2.5 py-2">
                {columns.map(col => (
                  <label
                    key={col.key as string}
                    className="flex items-center gap-3 text-xs font-semibold text-text cursor-pointer select-none py-2.5 px-3 bg-surface-2 hover:bg-surface-3 rounded-lg border border-border-color/50 transition-colors"
                  >
                    <Checkbox
                      checked={visibleColumns.has(col.key as string)}
                      onChange={() => toggleColumnVisibility(col.key as string)}
                    />
                    <span>{col.label}</span>
                  </label>
                ))}
              </div>
            </Drawer>
          </div>

          {/* CSV Export (Fully functional!) */}
          <Tooltip content="Export filtered results to CSV file" position="bottom">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 h-9 min-h-9"
              onClick={handleExportCSV}
            >
              <Download size={16} />
              <span>Export</span>
            </Button>
          </Tooltip>

        </div>
      </div>

      {/* ── Table Sheet ────────────────────────────────────────────── */}
      <div className="border border-border-color rounded-lg overflow-hidden bg-surface shadow-sm">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse select-text">
            
            {/* Table Header (Sticky Header supported) */}
            <thead className="bg-surface-2 border-b border-border-color sticky top-0 z-10 select-none">
              <tr>
                {/* Bulk Select Checkbox */}
                <th className="p-4 w-10">
                  <Checkbox
                    checked={paginatedData.length > 0 && paginatedData.every(item => selectedKeys.has(item[uniqueKey]))}
                    onChange={e => handleSelectAll(e.target.checked, paginatedData)}
                    aria-label="Select all rows"
                  />
                </th>
                
                {/* Column Headers */}
                {activeColumns.map(col => {
                  const isSortActive = sortColumn === col.key
                  const sortOrder = isSortActive ? sortDirection : undefined

                  return (
                    <th
                      key={col.key as string}
                      className={cn(
                        'p-0 text-xs font-semibold text-text-muted uppercase tracking-wider',
                        col.sortable && 'hover:text-text'
                      )}
                      aria-sort={sortOrder === 'asc' ? 'ascending' : sortOrder === 'desc' ? 'descending' : 'none'}
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col.key as string)}
                          onKeyDown={e => handleSortKeyDown(e, col.key as string)}
                          className="w-full text-left p-4 flex items-center gap-1.5 focus-visible:bg-surface-3 focus-visible:outline-none cursor-pointer"
                        >
                          <span>{col.label}</span>
                          <ArrowUpDown
                            size={14}
                            className={cn(
                              'text-text-subtle transition-colors',
                              isSortActive && 'text-accent'
                            )}
                          />
                        </button>
                      ) : (
                        <div className="p-4">{col.label}</div>
                      )}
                    </th>
                  )
                })}
              </tr>
            </thead>

            {/* Table Body */}
            <tbody>
              {isLoading ? (
                // 1. Loading Skeleton Grid
                Array.from({ length: rowsPerPage }).map((_, i) => (
                  <tr key={i} className="border-b border-border-color/50">
                    <td className="p-4"><Skeleton className="h-4 w-4 rounded-sm" /></td>
                    {activeColumns.map((_, idx) => (
                      <td key={idx} className="p-4">
                        <Skeleton className="h-4 w-5/6" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paginatedData.length === 0 ? (
                // 2. Empty State View
                <tr>
                  <td colSpan={activeColumns.length + 1} className="p-8">
                    <EmptyState title={emptyTitle} description={emptyDescription} className="border-none bg-transparent" />
                  </td>
                </tr>
              ) : (
                // 3. Data Rows
                paginatedData.map(item => {
                  const keyVal = item[uniqueKey]
                  const isSelected = selectedKeys.has(keyVal)
                  
                  return (
                    <tr
                      key={keyVal}
                      onClick={onRowClick ? (e) => {
                        // Prevent click on checkbox from triggering row click
                        if ((e.target as HTMLElement).closest('input[type="checkbox"]')) return
                        onRowClick(item)
                      } : undefined}
                      className={cn(
                        'border-b border-border-color/50 hover:bg-surface-2 transition-colors select-text',
                        onRowClick && 'cursor-pointer',
                        isSelected && 'bg-accent/5 hover:bg-accent/8'
                      )}
                    >
                      {/* Select row Checkbox */}
                      <td className="p-4 w-10">
                        <Checkbox
                          checked={isSelected}
                          onChange={e => handleSelectRow(keyVal, e.target.checked)}
                          aria-label={`Select row ${String(keyVal)}`}
                        />
                      </td>

                      {/* Data Columns */}
                      {activeColumns.map(col => {
                        const val = item[col.key]
                        return (
                          <td key={col.key as string} className="p-4 text-sm text-text whitespace-nowrap">
                            {col.render ? col.render(val, item) : String(val ?? '')}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })
              )}
            </tbody>
            
          </table>
        </div>
      </div>

      {/* ── Pagination Footer ───────────────────────────────────────── */}
      {!isLoading && totalItems > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-surface border border-border-color rounded-lg shadow-sm select-none">
          {/* Row indicator / count summary */}
          <div className="text-xs text-text-muted">
            Showing <span className="font-semibold text-text">{Math.min((currentPage - 1) * rowsPerPage + 1, totalItems)}</span> to{' '}
            <span className="font-semibold text-text">{Math.min(currentPage * rowsPerPage, totalItems)}</span> of{' '}
            <span className="font-semibold text-text">{totalItems}</span> records
            {selectedKeys.size > 0 && (
              <span className="ml-2 font-semibold text-accent">({selectedKeys.size} selected)</span>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* Rows Per Page dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted">Rows per page:</span>
              <select
                value={rowsPerPage}
                aria-label="Select rows per page"
                onChange={e => {
                  setRowsPerPage(Number(e.target.value))
                  setCurrentPage(1)
                }}
                className="text-xs font-semibold py-1.5 px-2 bg-surface-2 border border-border-color rounded-lg text-text outline-none focus:border-accent cursor-pointer"
              >
                {[5, 10, 20, 50].map(size => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            {/* Next / Prev Controls */}
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                isIconOnly
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </Button>
              
              <span className="text-xs font-semibold text-text min-w-[50px] text-center select-none">
                Page {currentPage} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                isIconOnly
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
