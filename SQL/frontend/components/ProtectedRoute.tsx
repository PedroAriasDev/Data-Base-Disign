'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getAuth, type Rol } from '@/lib/auth'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { ShieldAlert } from 'lucide-react'

interface ProtectedRouteProps {
  roles: Rol[]
  children: React.ReactNode
}

export function ProtectedRoute({ roles, children }: ProtectedRouteProps) {
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'authorized' | 'unauthorized' | 'forbidden'>('loading')

  useEffect(() => {
    const auth = getAuth()
    if (!auth) {
      router.replace('/login')
      setStatus('unauthorized')
      return
    }
    if (!roles.includes(auth.user.rol)) {
      setStatus('forbidden')
      return
    }
    setStatus('authorized')
  }, [router, roles])

  if (status === 'loading' || status === 'unauthorized') {
    return <LoadingSpinner fullPage />
  }

  if (status === 'forbidden') {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
        <ShieldAlert className="size-12 text-red-400" />
        <div>
          <h2 className="text-xl font-semibold text-foreground">403 – No autorizado</h2>
          <p className="text-muted-foreground mt-1">No tenés permiso para acceder a esta sección.</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
