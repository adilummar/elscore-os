import { Skeleton } from '@/components/ui/Skeleton'

export default function LoadingNotifications() {
  return (
    <div className="flex flex-col gap-6 animate-pulse select-none">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-2">
          <Skeleton variant="text" className="h-7 w-56" />
          <Skeleton variant="text" className="h-4 w-72" />
        </div>
        <Skeleton variant="rectangular" className="h-9 w-24 rounded-lg" />
      </div>

      {/* Status Tabs */}
      <Skeleton variant="rectangular" className="h-9 w-56 rounded-xl" />

      {/* Table Toolbar */}
      <div className="h-16 border border-border-color bg-surface rounded-lg w-full flex items-center justify-between px-4 gap-4">
        <Skeleton variant="rectangular" className="h-9 w-64 rounded-lg" />
        <div className="flex gap-3">
          <Skeleton variant="rectangular" className="h-9 w-28 rounded-lg" />
          <Skeleton variant="rectangular" className="h-9 w-24 rounded-lg" />
        </div>
      </div>

      {/* Table Rows */}
      <div className="border border-border-color bg-surface rounded-xl overflow-hidden">
        <div className="h-11 border-b border-border-color bg-surface-2 flex items-center px-4 gap-4">
          <Skeleton variant="rectangular" className="h-4 w-4" />
          <Skeleton variant="rectangular" className="h-4 w-1/3" />
          <Skeleton variant="rectangular" className="h-4 w-1/6 ml-auto" />
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-16 border-b border-border-color/50 flex items-center px-4 gap-4">
            <Skeleton variant="rectangular" className="h-4 w-4" />
            <Skeleton variant="circular" className="h-8 w-8" />
            <div className="flex flex-col gap-1.5 flex-1">
              <Skeleton variant="text" className="h-3.5 w-1/3" />
              <Skeleton variant="text" className="h-3 w-1/2" />
            </div>
            <Skeleton variant="rectangular" className="h-5 w-16 rounded-full" />
            <Skeleton variant="rectangular" className="h-5 w-14 rounded-full" />
            <Skeleton variant="text" className="h-3.5 w-16" />
          </div>
        ))}
      </div>
    </div>
  )
}
