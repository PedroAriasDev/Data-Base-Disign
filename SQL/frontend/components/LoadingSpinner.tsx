import { cn } from '@/lib/utils'

interface LoadingSpinnerProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
  fullPage?: boolean
}

export function LoadingSpinner({ className, size = 'md', fullPage }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'size-4 border-2',
    md: 'size-8 border-2',
    lg: 'size-12 border-[3px]',
  }

  const spinner = (
    <div
      role="status"
      aria-label="Cargando"
      className={cn(
        'rounded-full border-muted border-t-[#3B82F6] animate-spin',
        sizeClasses[size],
        className,
      )}
    />
  )

  if (fullPage) {
    return (
      <div className="flex h-64 w-full items-center justify-center">
        {spinner}
      </div>
    )
  }

  return spinner
}
