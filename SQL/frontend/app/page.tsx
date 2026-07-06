import Link from 'next/link'
import { BookOpen, Search, Bell, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0F172A]">
      {/* Navbar */}
      <header className="border-b border-[#1E293B] bg-[#0F172A]">
        <div className="mx-auto max-w-7xl flex h-14 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <BookOpen className="size-5 text-[#3B82F6]" />
            <span className="text-base font-bold text-white tracking-tight">UniArchive</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white hover:bg-[#1E293B]">
                Iniciar sesión
              </Button>
            </Link>
            <Link href="/registro">
              <Button size="sm" className="bg-[#3B82F6] hover:bg-[#2563EB] text-white">
                Registrarse
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center text-center px-4 py-20">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex justify-center">
            <div className="flex size-20 items-center justify-center rounded-2xl bg-[#1E293B] border border-[#334155]">
              <BookOpen className="size-10 text-[#3B82F6]" />
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white text-balance mb-6 leading-tight">
            La biblioteca de tu universidad,{' '}
            <span className="text-[#3B82F6]">siempre disponible</span>
          </h1>
          <p className="text-lg text-slate-400 mb-10 max-w-xl mx-auto text-pretty leading-relaxed">
            Gestioná préstamos, explorá el catálogo digital y recibí notificaciones automáticas
            desde cualquier dispositivo.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/login">
              <Button size="lg" className="bg-[#3B82F6] hover:bg-[#2563EB] text-white h-11 px-8 text-base">
                Iniciar sesión
                <ArrowRight className="size-4 ml-1" />
              </Button>
            </Link>
            <Link href="/registro">
              <Button
                variant="outline"
                size="lg"
                className="h-11 px-8 text-base border-[#334155] text-slate-200 bg-transparent hover:bg-[#1E293B] hover:text-white"
              >
                Registrarse
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="border-t border-[#1E293B] py-16 px-4">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-bold text-white mb-10 text-balance">
            Todo lo que necesitás en un solo lugar
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            <Card className="bg-[#1E293B] border-[#334155] text-white">
              <CardContent className="pt-6 flex flex-col items-start gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#3B82F6]/20">
                  <Search className="size-5 text-[#3B82F6]" />
                </div>
                <h3 className="font-semibold text-base">Catálogo digital</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Buscá libros por título, autor o tema y consultá la disponibilidad de ejemplares en tiempo real.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-[#1E293B] border-[#334155] text-white">
              <CardContent className="pt-6 flex flex-col items-start gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#10B981]/20">
                  <BookOpen className="size-5 text-[#10B981]" />
                </div>
                <h3 className="font-semibold text-base">Gestión de préstamos</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Registrá nuevos préstamos, devoluciones y consultá vencimientos desde el panel del bibliotecario.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-[#1E293B] border-[#334155] text-white">
              <CardContent className="pt-6 flex flex-col items-start gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#F59E0B]/20">
                  <Bell className="size-5 text-[#F59E0B]" />
                </div>
                <h3 className="font-semibold text-base">Notificaciones automáticas</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Los lectores reciben alertas por email cuando hay ejemplares disponibles y recordatorios de vencimiento.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1E293B] py-6 text-center">
        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} Universidad Nacional · UniArchive
        </p>
      </footer>
    </div>
  )
}
