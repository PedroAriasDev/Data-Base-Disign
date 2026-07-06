'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Plus, X, BookMarked, RotateCcw } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { apiFetch } from '@/lib/auth'

function NuevoPrestamo() {
  const [numLector, setNumLector] = useState('')
  const [codEjemplarInput, setCodEjemplarInput] = useState('')
  const [codEjemplares, setCodEjemplares] = useState<string[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const addEjemplar = () => {
    const val = codEjemplarInput.trim()
    if (!val) return
    if (codEjemplares.includes(val)) {
      toast.warning('Ese ejemplar ya fue agregado')
      return
    }
    setCodEjemplares((prev) => [...prev, val])
    setCodEjemplarInput('')
  }

  const removeEjemplar = (cod: string) =>
    setCodEjemplares((prev) => prev.filter((c) => c !== cod))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!numLector) e.numLector = 'El número de lector es obligatorio'
    if (codEjemplares.length === 0) e.ejemplares = 'Agregá al menos un ejemplar'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    try {
      const data = await apiFetch<{ id_prestamo?: number | string }>('/prestamos', {
        method: 'POST',
        body: JSON.stringify({ num_lector: numLector, cod_ejemplares: codEjemplares }),
      })
      toast.success(`Préstamo registrado${data.id_prestamo ? ` (ID: ${data.id_prestamo})` : ''}`)
      setNumLector('')
      setCodEjemplares([])
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al registrar préstamo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <div>
        <Label htmlFor="num-lector">Número de lector</Label>
        <Input
          id="num-lector"
          type="number"
          value={numLector}
          onChange={(e) => { setNumLector(e.target.value); if (errors.numLector) setErrors((p) => ({ ...p, numLector: '' })) }}
          placeholder="Nº de lector"
          className="mt-1 max-w-xs"
          aria-invalid={!!errors.numLector}
        />
        {errors.numLector && <p className="text-xs text-[#EF4444] mt-1">{errors.numLector}</p>}
      </div>

      <div>
        <Label>Ejemplares</Label>
        <div className="flex gap-2 mt-1 max-w-md">
          <Input
            value={codEjemplarInput}
            onChange={(e) => setCodEjemplarInput(e.target.value)}
            placeholder="Código de ejemplar"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                e.preventDefault()
                addEjemplar()
              }
            }}
          />
          <Button type="button" variant="outline" onClick={addEjemplar}>
            <Plus className="size-4 mr-1" />
            Agregar
          </Button>
        </div>
        {errors.ejemplares && <p className="text-xs text-[#EF4444] mt-1">{errors.ejemplares}</p>}

        {codEjemplares.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {codEjemplares.map((cod) => (
              <span
                key={cod}
                className="flex items-center gap-1.5 rounded-full bg-[#3B82F6]/10 border border-[#3B82F6]/30 px-3 py-1 text-sm text-[#3B82F6] font-medium"
              >
                {cod}
                <button
                  type="button"
                  onClick={() => removeEjemplar(cod)}
                  className="hover:text-red-500 transition-colors"
                  aria-label={`Quitar ${cod}`}
                >
                  <X className="size-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div>
        <Button
          type="submit"
          disabled={loading}
          className="bg-[#3B82F6] hover:bg-[#2563EB] text-white"
        >
          {loading && <LoadingSpinner size="sm" className="mr-2" />}
          <BookMarked className="size-4 mr-1.5" />
          Registrar préstamo
        </Button>
      </div>
    </form>
  )
}

function RegistrarDevolucion() {
  const [idPrestamo, setIdPrestamo] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!idPrestamo.trim()) { setError('El ID del préstamo es obligatorio'); return }
    setError('')
    setLoading(true)
    try {
      await apiFetch(`/prestamos/${idPrestamo}/devolucion`, { method: 'POST' })
      toast.success('Devolución registrada correctamente')
      setIdPrestamo('')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al registrar devolución')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <div>
        <Label htmlFor="id-prestamo">ID del préstamo</Label>
        <Input
          id="id-prestamo"
          type="text"
          value={idPrestamo}
          onChange={(e) => { setIdPrestamo(e.target.value); setError('') }}
          placeholder="Ingresá el ID del préstamo"
          className="mt-1 max-w-xs"
          aria-invalid={!!error}
        />
        {error && <p className="text-xs text-[#EF4444] mt-1">{error}</p>}
      </div>

      <div>
        <Button
          type="submit"
          disabled={loading}
          className="bg-[#10B981] hover:bg-emerald-600 text-white"
        >
          {loading && <LoadingSpinner size="sm" className="mr-2" />}
          <RotateCcw className="size-4 mr-1.5" />
          Registrar devolución
        </Button>
      </div>
    </form>
  )
}

export default function PrestamosPage() {
  return (
    <ProtectedRoute roles={['bibliotecario']}>
      <AppShell>
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">Gestión de préstamos</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Registrá nuevos préstamos y devoluciones</p>
          </div>

          <Tabs defaultValue="nuevo">
            <TabsList className="mb-6">
              <TabsTrigger value="nuevo">Nuevo préstamo</TabsTrigger>
              <TabsTrigger value="devolucion">Registrar devolución</TabsTrigger>
            </TabsList>

            <TabsContent value="nuevo">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BookMarked className="size-4 text-[#3B82F6]" />
                    Nuevo préstamo
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <NuevoPrestamo />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="devolucion">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <RotateCcw className="size-4 text-[#10B981]" />
                    Registrar devolución
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RegistrarDevolucion />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </AppShell>
    </ProtectedRoute>
  )
}
