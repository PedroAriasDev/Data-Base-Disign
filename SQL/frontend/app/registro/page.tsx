'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { BookOpen, GraduationCap, UserCheck, Scroll, Eye, EyeOff, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Toaster } from '@/components/ui/sonner'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { cn } from '@/lib/utils'

type Subrol = 'alumno' | 'docente' | 'egresado' | null

interface FormData {
  nombre: string
  apellido: string
  cuil: string
  telefono: string
  email: string
  contrasena: string
  confirmarContrasena: string
  libreta_universitaria: string
  fecha_egreso: string
}

const INITIAL_FORM: FormData = {
  nombre: '',
  apellido: '',
  cuil: '',
  telefono: '',
  email: '',
  contrasena: '',
  confirmarContrasena: '',
  libreta_universitaria: '',
  fecha_egreso: '',
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return <p className="text-xs text-[#EF4444] mt-1">{msg}</p>
}

const roleCards = [
  {
    value: 'alumno' as Subrol,
    label: 'Alumno',
    icon: GraduationCap,
    description: 'Estudiante universitario activo',
  },
  {
    value: 'docente' as Subrol,
    label: 'Docente',
    icon: UserCheck,
    description: 'Docente o investigador',
  },
  {
    value: 'egresado' as Subrol,
    label: 'Egresado',
    icon: Scroll,
    description: 'Graduado de la institución',
  },
]

function formatCUIL(value: string) {
  const digits = value.replace(/\D/g, '')
  if (digits.length <= 2) return digits
  if (digits.length <= 10) return `${digits.slice(0, 2)}-${digits.slice(2)}`
  return `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10, 11)}`
}

export default function RegistroPage() {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2>(1)
  const [subrol, setSubrol] = useState<Subrol>(null)
  const [form, setForm] = useState<FormData>(INITIAL_FORM)
  const [errors, setErrors] = useState<Partial<FormData>>({})
  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)

  const updateField = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const validateForm = (): Partial<FormData> => {
    const e: Partial<FormData> = {}
    if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio'
    if (!form.apellido.trim()) e.apellido = 'El apellido es obligatorio'
    const cuilClean = form.cuil.replace(/\D/g, '')
    if (!form.cuil) e.cuil = 'El CUIL es obligatorio'
    else if (cuilClean.length !== 11) e.cuil = 'El CUIL debe tener 11 dígitos (XX-XXXXXXXX-X)'
    if (!form.telefono.trim()) e.telefono = 'El teléfono es obligatorio'
    if (!form.email.trim()) e.email = 'El email es obligatorio'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Email inválido'
    if (!form.contrasena) e.contrasena = 'La contraseña es obligatoria'
    else if (form.contrasena.length < 6) e.contrasena = 'Mínimo 6 caracteres'
    if (!form.confirmarContrasena) e.confirmarContrasena = 'Confirmá la contraseña'
    else if (form.contrasena !== form.confirmarContrasena) e.confirmarContrasena = 'Las contraseñas no coinciden'
    if (subrol === 'alumno' && !form.libreta_universitaria.trim())
      e.libreta_universitaria = 'La libreta universitaria es obligatoria'
    if (subrol === 'egresado' && !form.fecha_egreso)
      e.fecha_egreso = 'La fecha de egreso es obligatoria'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validateForm()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setLoading(true)
    try {
      const body: Record<string, string> = {
        nombre: form.nombre,
        apellido: form.apellido,
        cuil: form.cuil,
        telefono: form.telefono,
        email: form.email,
        contrasena: form.contrasena,
        rol: 'lector',
        subrol: subrol!,
      }
      if (subrol === 'alumno') body.libreta_universitaria = form.libreta_universitaria
      if (subrol === 'egresado') body.fecha_egreso = form.fecha_egreso

      const res = await fetch('/api/auth/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || 'Error al registrarse')
      toast.success('Cuenta creada correctamente')
      router.push('/login')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al registrarse')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0F172A] px-4 py-12">
      <Toaster richColors position="top-right" />

      <div className="mx-auto max-w-lg">
        {/* Header */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="size-6 text-[#3B82F6]" />
            <span className="text-xl font-bold text-white tracking-tight">UniArchive</span>
          </div>
          <p className="text-slate-400 text-sm">
            Paso {step} de 2 — {step === 1 ? 'Seleccioná tu rol' : 'Completá tus datos'}
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8">
          <div className="flex-1 h-1.5 rounded-full bg-[#3B82F6]" />
          <div className={cn('flex-1 h-1.5 rounded-full transition-colors', step === 2 ? 'bg-[#3B82F6]' : 'bg-[#1E293B]')} />
        </div>

        {step === 1 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-white text-center mb-2">¿Cuál es tu rol?</h2>
            <div className="grid gap-4">
              {roleCards.map(({ value, label, icon: Icon, description }) => (
                <button
                  key={value}
                  onClick={() => { setSubrol(value); setStep(2) }}
                  className={cn(
                    'flex items-center gap-4 rounded-xl border p-5 text-left transition-all hover:border-[#3B82F6]',
                    subrol === value
                      ? 'border-[#3B82F6] bg-[#3B82F6]/10'
                      : 'border-[#334155] bg-[#1E293B]',
                  )}
                >
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#3B82F6]/20">
                    <Icon className="size-6 text-[#3B82F6]" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{label}</p>
                    <p className="text-sm text-slate-400">{description}</p>
                  </div>
                </button>
              ))}
            </div>
            <p className="mt-4 text-center text-sm text-slate-400">
              ¿Ya tenés cuenta?{' '}
              <Link href="/login" className="text-[#3B82F6] hover:underline font-medium">
                Iniciar sesión
              </Link>
            </p>
          </div>
        )}

        {step === 2 && (
          <Card className="bg-[#1E293B] border-[#334155]">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-6">
                <button
                  onClick={() => setStep(1)}
                  className="text-slate-400 hover:text-white transition-colors"
                  aria-label="Volver"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <div>
                  <h2 className="text-white font-semibold">Datos personales</h2>
                  <p className="text-xs text-slate-400 capitalize">Registrándose como {subrol}</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="nombre" className="text-slate-200">Nombre</Label>
                    <Input
                      id="nombre"
                      value={form.nombre}
                      onChange={(e) => updateField('nombre', e.target.value)}
                      placeholder="Juan"
                      className="mt-1 bg-[#0F172A] border-[#334155] text-white placeholder:text-slate-500"
                      aria-invalid={!!errors.nombre}
                    />
                    <FieldError msg={errors.nombre} />
                  </div>
                  <div>
                    <Label htmlFor="apellido" className="text-slate-200">Apellido</Label>
                    <Input
                      id="apellido"
                      value={form.apellido}
                      onChange={(e) => updateField('apellido', e.target.value)}
                      placeholder="Pérez"
                      className="mt-1 bg-[#0F172A] border-[#334155] text-white placeholder:text-slate-500"
                      aria-invalid={!!errors.apellido}
                    />
                    <FieldError msg={errors.apellido} />
                  </div>
                </div>

                <div>
                  <Label htmlFor="cuil" className="text-slate-200">CUIL</Label>
                  <Input
                    id="cuil"
                    value={form.cuil}
                    onChange={(e) => updateField('cuil', formatCUIL(e.target.value))}
                    placeholder="20-12345678-9"
                    maxLength={13}
                    className="mt-1 bg-[#0F172A] border-[#334155] text-white placeholder:text-slate-500"
                    aria-invalid={!!errors.cuil}
                  />
                  <FieldError msg={errors.cuil} />
                </div>

                <div>
                  <Label htmlFor="telefono" className="text-slate-200">Teléfono</Label>
                  <Input
                    id="telefono"
                    type="tel"
                    value={form.telefono}
                    onChange={(e) => updateField('telefono', e.target.value)}
                    placeholder="+54 11 1234-5678"
                    className="mt-1 bg-[#0F172A] border-[#334155] text-white placeholder:text-slate-500"
                    aria-invalid={!!errors.telefono}
                  />
                  <FieldError msg={errors.telefono} />
                </div>

                <div>
                  <Label htmlFor="email" className="text-slate-200">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="tu@email.com"
                    className="mt-1 bg-[#0F172A] border-[#334155] text-white placeholder:text-slate-500"
                    aria-invalid={!!errors.email}
                  />
                  <FieldError msg={errors.email} />
                </div>

                <div>
                  <Label htmlFor="contrasena" className="text-slate-200">Contraseña</Label>
                  <div className="relative mt-1">
                    <Input
                      id="contrasena"
                      type={showPw ? 'text' : 'password'}
                      value={form.contrasena}
                      onChange={(e) => updateField('contrasena', e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="pr-10 bg-[#0F172A] border-[#334155] text-white placeholder:text-slate-500"
                      aria-invalid={!!errors.contrasena}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  <FieldError msg={errors.contrasena} />
                </div>

                <div>
                  <Label htmlFor="confirmar" className="text-slate-200">Confirmar contraseña</Label>
                  <div className="relative mt-1">
                    <Input
                      id="confirmar"
                      type={showConfirm ? 'text' : 'password'}
                      value={form.confirmarContrasena}
                      onChange={(e) => updateField('confirmarContrasena', e.target.value)}
                      placeholder="Repetí la contraseña"
                      className="pr-10 bg-[#0F172A] border-[#334155] text-white placeholder:text-slate-500"
                      aria-invalid={!!errors.confirmarContrasena}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  <FieldError msg={errors.confirmarContrasena} />
                </div>

                {/* Conditional fields */}
                {subrol === 'alumno' && (
                  <div>
                    <Label htmlFor="libreta" className="text-slate-200">Libreta universitaria</Label>
                    <Input
                      id="libreta"
                      value={form.libreta_universitaria}
                      onChange={(e) => updateField('libreta_universitaria', e.target.value)}
                      placeholder="Nº de libreta"
                      className="mt-1 bg-[#0F172A] border-[#334155] text-white placeholder:text-slate-500"
                      aria-invalid={!!errors.libreta_universitaria}
                    />
                    <FieldError msg={errors.libreta_universitaria} />
                  </div>
                )}

                {subrol === 'egresado' && (
                  <div>
                    <Label htmlFor="fecha-egreso" className="text-slate-200">Fecha de egreso</Label>
                    <Input
                      id="fecha-egreso"
                      type="date"
                      value={form.fecha_egreso}
                      onChange={(e) => updateField('fecha_egreso', e.target.value)}
                      className="mt-1 bg-[#0F172A] border-[#334155] text-white"
                      aria-invalid={!!errors.fecha_egreso}
                    />
                    <FieldError msg={errors.fecha_egreso} />
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-[#3B82F6] hover:bg-[#2563EB] text-white mt-2"
                >
                  {loading && <LoadingSpinner size="sm" className="mr-2" />}
                  Crear cuenta
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
