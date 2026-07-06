'use client'

import { useRouter } from 'next/navigation'
import { clearAuth, getAuth } from '@/lib/auth'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BookOpen, LogOut } from 'lucide-react'

const rolLabels: Record<string, string> = {
  lector: 'Lector',
  bibliotecario: 'Bibliotecario',
  administrador: 'Administrador',
}

export function Navbar() {
  const router = useRouter()
  const auth = getAuth()

  const handleLogout = () => {
    clearAuth()
    router.push('/')
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1E293B] bg-[#0F172A] text-white shadow-md">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <div className="flex items-center gap-2 font-semibold text-white">
          <BookOpen className="size-5 text-[#3B82F6]" />
          <span className="text-base font-bold tracking-tight">UniArchive</span>
        </div>

        {/* User info + logout */}
        {auth && (
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-slate-300">
              {auth.user.nombre}
            </span>
            <Badge variant="navy" className="capitalize text-xs bg-[#3B82F6] text-white border-[#3B82F6]">
              {rolLabels[auth.user.rol] ?? auth.user.rol}
            </Badge>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleLogout}
              className="text-slate-300 hover:text-white hover:bg-[#1E293B]"
              title="Cerrar sesión"
            >
              <LogOut className="size-4" />
              <span className="sr-only">Cerrar sesión</span>
            </Button>
          </div>
        )}
      </div>
    </header>
  )
}
