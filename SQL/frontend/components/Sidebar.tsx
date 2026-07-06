'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getAuth, type Rol } from '@/lib/auth'
import { cn } from '@/lib/utils'
import {
  BookOpen,
  BookMarked,
  AlertTriangle,
  LayoutDashboard,
  BarChart2,
  FileText,
  KeyRound,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
  roles: Rol[]
}

const navItems: NavItem[] = [
  { href: '/catalogo', label: 'Catálogo', icon: BookOpen, roles: ['lector', 'bibliotecario'] },
  { href: '/prestamos', label: 'Préstamos', icon: BookMarked, roles: ['bibliotecario'] },
  { href: '/prestamos/vencidos', label: 'Vencidos', icon: AlertTriangle, roles: ['bibliotecario'] },
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, roles: ['administrador'] },
  { href: '/admin/estadisticas', label: 'Estadísticas', icon: BarChart2, roles: ['administrador'] },
  { href: '/admin/logs', label: 'Logs', icon: FileText, roles: ['administrador'] },
  { href: '/admin/credenciales', label: 'Credenciales', icon: KeyRound, roles: ['administrador'] },
]

export function Sidebar() {
  const pathname = usePathname()
  const auth = getAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (!auth) return null

  const filtered = navItems.filter((item) => item.roles.includes(auth.user.rol))

  const SidebarContent = () => (
    <nav className="flex flex-col gap-1 p-3" aria-label="Navegación principal">
      {filtered.map((item) => {
        const Icon = item.icon
        const isActive = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-[#3B82F6] text-white'
                : 'text-slate-300 hover:bg-[#1E293B] hover:text-white',
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed bottom-4 right-4 z-50 flex size-12 items-center justify-center rounded-full bg-[#3B82F6] text-white shadow-lg md:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Abrir menú"
      >
        {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-64 bg-[#0F172A] shadow-xl">
            <div className="flex h-14 items-center px-4 border-b border-[#1E293B]">
              <span className="text-white font-bold">Menú</span>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 shrink-0 bg-[#0F172A] min-h-[calc(100vh-3.5rem)] border-r border-[#1E293B]">
        <SidebarContent />
      </aside>
    </>
  )
}
