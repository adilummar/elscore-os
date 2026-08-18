import * as React from 'react'
import { Hammer } from 'lucide-react'
import { Card, CardContent } from './Card'

export interface ComingSoonProps {
  title: string
  module: 'Revenue Engine' | 'Academic OS' | 'Dashboard'
}

export function ComingSoon({ title, module }: ComingSoonProps) {
  return (
    <div className="flex flex-col gap-6 select-none animate-fade-in">
      
      {/* Header Info */}
      <div>
        <span className="text-[10px] font-bold text-accent uppercase tracking-wider block mb-1">
          {module}
        </span>
        <h1 className="text-2xl font-bold text-text tracking-tight m-0 select-text">
          {title}
        </h1>
      </div>

      {/* Under Construction card */}
      <Card className="border-dashed py-12 max-w-xl mx-auto w-full text-center">
        <CardContent className="flex flex-col items-center justify-center gap-4">
          <div className="h-12 w-12 rounded-lg bg-accent-subtle border border-accent-ring flex items-center justify-center text-accent mb-2 shadow-sm shrink-0 animate-pulse">
            <Hammer size={22} />
          </div>
          
          <h3 className="text-base font-bold text-text m-0 tracking-tight">
            Feature Coming Soon
          </h3>
          <p className="text-sm text-text-muted max-w-sm m-0 leading-relaxed">
            The `{title}` page under {module} is currently under active development. Standard layouts, tables, and mutation states will be connected in the next stage.
          </p>
        </CardContent>
      </Card>

    </div>
  )
}
