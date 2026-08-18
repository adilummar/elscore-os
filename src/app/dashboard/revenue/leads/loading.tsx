import { Skeleton } from '@/components/ui/Skeleton'

export default function LoadingLeads() {
  return (
    <div className="flex flex-col gap-6 animate-pulse select-none">
      {/* Header Skeleton */}
      <div className="flex justify-between items-center mb-2">
        <div className="flex flex-col gap-2">
          <Skeleton variant="text" className="h-6 w-48" />
          <Skeleton variant="text" className="h-4 w-32" />
        </div>
        <Skeleton variant="rectangular" className="h-11 w-32 rounded-lg" />
      </div>

      {/* Toolbar Skeleton */}
      <div className="h-16 border border-border-color bg-surface rounded-lg w-full flex items-center justify-between p-4 gap-4">
        <Skeleton variant="rectangular" className="h-10 w-64 rounded-lg" />
        <div className="flex gap-3">
          <Skeleton variant="rectangular" className="h-9 w-24 rounded-lg" />
          <Skeleton variant="rectangular" className="h-9 w-24 rounded-lg" />
        </div>
      </div>

      {/* Grid Table Skeleton */}
      <div className="border border-border-color bg-surface rounded-lg w-full overflow-hidden">
        <div className="h-11 border-b border-border-color bg-surface-2 w-full flex items-center px-4 justify-between">
          <Skeleton variant="rectangular" className="h-4 w-4" />
          <Skeleton variant="rectangular" className="h-4 w-1/6" />
          <Skeleton variant="rectangular" className="h-4 w-1/5" />
          <Skeleton variant="rectangular" className="h-4 w-1/6" />
          <Skeleton variant="rectangular" className="h-4 w-1/6" />
          <Skeleton variant="rectangular" className="h-4 w-1/12" />
        </div>
        
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-14 border-b border-border-color/50 w-full flex items-center px-4 justify-between">
            <Skeleton variant="rectangular" className="h-4 w-4" />
            <Skeleton variant="rectangular" className="h-4 w-1/6" />
            <Skeleton variant="rectangular" className="h-4 w-1/5" />
            <Skeleton variant="rectangular" className="h-4 w-1/6" />
            <Skeleton variant="rectangular" className="h-4 w-1/6" />
            <Skeleton variant="rectangular" className="h-4 w-1/12" />
          </div>
        ))}
      </div>
    </div>
  )
}
