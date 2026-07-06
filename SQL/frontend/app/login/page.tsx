'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { BookOpen, Eye, EyeOff } from 'lucide-react'
import { setAuth } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Toaster } from '@/components/ui/sonner'
import { LoadingSpinner } from '@/components/LoadingSpinner'

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return <p className="text-xs text-[#EF4444] mt-1">{msg}</p>
}

function LectorForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!email) e.email = 'El email es obligatorio'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Email inválido'
    if (!password) e.password = 'La contraseña es obligatoria'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login/lector', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, contrasena: password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || 'Credenciales incorrectas')
      setAuth({ token: data.token, user: data.user })
      router.push('/catalogo')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div>
        <Label htmlFor="lector-email">Email</Label>
        <Input
          id="lector-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@email.com"
          className="mt-1"
          aria-invalid={!!errors.email}
        />
        <FieldError msg={errors.email} />
      </div>
      <div>
        <Label htmlFor="lector-pw">Contraseña</Label>
        <div className="relative mt-1">
          <Input
            id="lector-pw"
            type={showPw ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="pr-10"
            aria-invalid={!!errors.password}
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label={showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        <FieldError msg={errors.password} />
      </div>
      <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] text-white mt-1">
        {loading ? <LoadingSpinner size="sm" className="mr-2" /> : null}
        Iniciar sesión
      </Button>
    </form>
  )
}

function StaffForm({ endpoint, redirectTo }: { endpoint: string; redirectTo: string }) {
  const router = useRouter()
  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!usuario) e.usuario = 'El usuario es obligatorio'
    if (!password) e.password = 'La contraseña es obligatoria'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, contrasena: password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || 'Credenciales incorrectas')
      setAuth({ token: data.token, user: data.user })
      router.push(redirectTo)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div>
        <Label htmlFor={`${endpoint}-usuario`}>Usuario</Label>
        <Input
          id={`${endpoint}-usuario`}
          type="text"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          placeholder="nombre de usuario"
          className="mt-1"
          aria-invalid={!!errors.usuario}
        />
        <FieldError msg={errors.usuario} />
      </div>
      <div>
        <Label htmlFor={`${endpoint}-pw`}>Contraseña</Label>
        <div className="relative mt-1">
          <Input
            id={`${endpoint}-pw`}
            type={showPw ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="pr-10"
            aria-invalid={!!errors.password}
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label={showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        <FieldError msg={errors.password} />
      </div>
      <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] text-white mt-1">
        {loading ? <LoadingSpinner size="sm" className="mr-2" /> : null}
        Iniciar sesión
      </Button>
    </form>
  )
}

// 1. Subcomponente aislado que consume useSearchParams de forma segura
function LoginForm() {
  const searchParams = useSearchParams()
  const defaultTab = searchParams?.get('tab') ?? 'lector'

  return (
    <Card className="w-full max-w-md bg-[#1E293B] border-[#334155]">
      <CardHeader className="pb-2">
        <CardTitle className="text-white text-xl">Iniciar sesión</CardTitle>
        <CardDescription className="text-slate-400">
          Seleccioná tu tipo de usuario
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={defaultTab}>
          <TabsList className="w-full bg-[#0F172A] mb-6">
            <TabsTrigger value="lector" className="flex-1 data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white">
              Lector
            </TabsTrigger>
            <TabsTrigger value="bibliotecario" className="flex-1 data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white">
              Bibliotecario
            </TabsTrigger>
            <TabsTrigger value="administrador" className="flex-1 data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white">
              Administrador
            </TabsTrigger>
          </TabsList>
          <TabsContent value="lector">
            <LectorForm />
          </TabsContent>
          <TabsContent value="bibliotecario">
            <StaffForm endpoint="/api/auth/login/bibliotecario" redirectTo="/catalogo" />
          </TabsContent>
          <TabsContent value="administrador">
            <StaffForm endpoint="/api/auth/login/administrador" redirectTo="/admin" />
          </TabsContent>
        </Tabs>
        <p className="mt-5 text-center text-sm text-slate-400">
          ¿No tenés cuenta?{' '}
          <Link href="/registro" className="text-[#3B82F6] hover:underline font-medium">
            Registrarse
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}

// 2. Componente principal que envuelve el formulario en un Suspense Boundary
export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0F172A] px-4 py-12">
      <Toaster richColors position="top-right" />
      <div className="mb-8 flex flex-col items-center gap-3">
        <div className="flex items-center gap-2">
          <BookOpen className="size-6 text-[#3B82F6]" />
          <span className="text-xl font-bold text-white tracking-tight">UniArchive</span>
        </div>
        <p className="text-slate-400 text-sm">Ingresá con tu cuenta</p>
      </div>

      <Suspense fallback={
        <Card className="w-full max-w-md bg-[#1E293B] border-[#334155] min-h-[300px] flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </Card>
      }>
        <LoginForm />
      </Suspense>
    </div>
  )
}