'use client'

import Link from 'next/link'
import { Users, BookMarked, AlertTriangle, BookOpen, BarChart2, FileText, KeyRound, User } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Card, CardContent } from '@/components/ui/card'
import { getAuth } from '@/lib/auth'

const stats = [
  { label: 'Lectores registrados', value: '—', icon: Users, color: 'text-[#3B82F6]', bg: 'bg-[#3B82F6]/10' },
  { label: 'Préstamos activos', value: '—', icon: BookMarked, color: 'text-[#10B981]', bg: 'bg-[#10B981]/10' },
  { label: 'Préstamos vencidos', value: '—', icon: AlertTriangle, color: 'text-[#EF4444]', bg: 'bg-[#EF4444]/10' },
  { label: 'Libros en catálogo', value: '—', icon: BookOpen, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10' },
]

const navCards = [
  {
    href: '/admin/estadisticas',
    label: 'Estadísticas',
    description: 'Comparativas mensuales y anuales por criterio',
    icon: BarChart2,
    color: 'text-[#3B82F6]',
    bg: 'bg-[#3B82F6]/10',
  },
  {
    href: '/admin/logs',
    label: 'Logs del sistema',
    description: 'Registro de actividad de bibliotecarios y lectores',
    icon: FileText,
    color: 'text-[#10B981]',
    bg: 'bg-[#10B981]/10',
  },
  {
    href: '/admin/credenciales',
    label: 'Credenciales',
    description: 'Actualizá usuario y contraseña del personal',
    icon: KeyRound,
    color: 'text-[#F59E0B]',
    bg: 'bg-[#F59E0B]/10',
  },
]

export default function AdminPage() {
  const auth = getAuth()

  return (
    <ProtectedRoute roles={['administrador']}>
      <AppShell>
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground">Panel de administración</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Resumen general del sistema UniArchive</p>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map(({ label, value, icon: Icon, color, bg }) => (
              <Card key={label}>
                <CardContent className="pt-5 flex flex-col gap-2">
                  <div className={`flex size-10 items-center justify-center rounded-lg ${bg}`}>
                    <Icon className={`size-5 ${color}`} />
                  </div>
                  <p className="text-2xl font-bold text-foreground">{value}</p>
                  <p className="text-xs text-muted-foreground leading-snug">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Nav cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {navCards.map(({ href, label, description, icon: Icon, color, bg }) => (
              <Link key={href} href={href}>
                <Card className="h-full hover:shadow-md hover:border-[#3B82F6]/40 transition-all cursor-pointer group">
                  <CardContent className="pt-5 flex flex-col gap-3">
                    <div className={`flex size-10 items-center justify-center rounded-lg ${bg}`}>
                      <Icon className={`size-5 ${color}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground group-hover:text-[#3B82F6] transition-colors">{label}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}

            {/* Admin user card */}
            <Card>
              <CardContent className="pt-5 flex flex-col gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#8B5CF6]/10">
                  <User className="size-5 text-[#8B5CF6]" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Administrador</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {auth?.user.nombre ?? 'Usuario admin'}
                  </p>
                  <p className="text-xs text-[#8B5CF6] font-medium mt-1">Rol: Administrador</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  )
}
