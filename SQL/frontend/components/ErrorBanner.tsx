'use client'

import { useState } from 'react'
import { AlertCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ErrorBannerProps {
  message: string
  className?: string
  onDismiss?: () => void
}

export function ErrorBanner({ message, className, onDismiss }: ErrorBannerProps) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700',
        className,
      )}
    >
      <AlertCircle className="size-4 mt-0.5 shrink-0" />
      <p className="text-sm flex-1">{message}</p>
      <button
        onClick={() => {
          setDismissed(true)
          onDismiss?.()
        }}
        className="text-red-400 hover:text-red-700 transition-colors"
        aria-label="Descartar"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}
