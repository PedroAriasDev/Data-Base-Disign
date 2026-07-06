import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary/10 text-primary border border-primary/20',
        secondary: 'bg-secondary text-secondary-foreground border border-border',
        success: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
        destructive: 'bg-red-100 text-red-700 border border-red-200',
        warning: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
        outline: 'border border-border text-foreground',
        blue: 'bg-blue-100 text-blue-700 border border-blue-200',
        navy: 'bg-[#0F172A] text-white border border-[#1E293B]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
