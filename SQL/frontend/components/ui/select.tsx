import * as React from 'react'
import { cn } from '@/lib/utils'

function Select({ className, ...props }: React.ComponentProps<'select'>) {
  return (
    <select
      data-slot="select"
      className={cn(
        'flex h-9 w-full rounded-lg border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'appearance-none bg-no-repeat',
        className,
      )}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundPosition: 'right 8px center',
        paddingRight: '32px',
      }}
      {...props}
    />
  )
}

export { Select }
