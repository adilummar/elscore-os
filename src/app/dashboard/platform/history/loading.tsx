import { Skeleton } from '@/components/ui/Skeleton'

export default function LoadingHistory() {
  return (
    <div className="flex flex-col gap-6 animate-pulse select-none">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-2">
          <Skeleton variant="text" className="h-7 w-48" />
          <Skeleton variant="text" className="h-4 w-80" />
        </div>
        <div className="flex gap-2">
          <Skeleton variant="rectangular" className="h-9 w-24 rounded-lg" />
          <Skeleton variant="rectangular" className="h-9 w-24 rounded-lg" />
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} variant="rectangular" className="h-16 rounded-xl" />
        ))}
      </div>

      {/* Toolbar */}
      <div className="h-16 border border-border-color bg-surface rounded-lg w-full flex items-center justify-between px-4 gap-4">
        <Skeleton variant="rectangular" className="h-9 w-64 rounded-lg" />
        <div className="flex gap-3">
          <Skeleton variant="rectangular" className="h-9 w-28 rounded-lg" />
          <Skeleton variant="rectangular" className="h-9 w-24 rounded-lg" />
        </div>
      </div>

      {/* Table */}
      <div className="border border-border-color bg-surface rounded-xl overflow-hidden">
        <div className="h-11 border-b border-border-color bg-surface-2 flex items-center px-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} variant="rectangular" className="h-4 flex-1" />
          ))}
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-14 border-b border-border-color/50 flex items-center px-4 gap-4">
            <div className="flex flex-col gap-1.5 w-28">
              <Skeleton variant="text" className="h-3.5 w-full" />
              <Skeleton variant="text" className="h-3 w-3/4" />
            </div>
            <Skeleton variant="rectangular" className="h-5 w-16 rounded-full" />
            <div className="flex flex-col gap-1.5 w-24">
              <Skeleton variant="text" className="h-3.5 w-full" />
              <Skeleton variant="text" className="h-3 w-1/2" />
            </div>
            <div className="flex items-center gap-2 flex-1">
              <Skeleton variant="circular" className="h-6 w-6" />
              <Skeleton variant="text" className="h-3.5 w-24" />
            </div>
            <Skeleton variant="text" className="h-3.5 w-20" />
            <Skeleton variant="rectangular" className="h-5 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
