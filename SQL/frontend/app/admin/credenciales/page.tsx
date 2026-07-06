'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { KeyRound, Eye, EyeOff, ShieldAlert } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog'
import { apiFetch } from '@/lib/auth'

interface CredForm {
  usuario: string
  contrasena: string
  confirmar: string
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return <p className="text-xs text-[#EF4444] mt-1">{msg}</p>
}

function CredencialesCard({
  title,
  endpoint,
}: {
  title: string
  endpoint: string
}) {
  const [form, setForm] = useState<CredForm>({ usuario: '', contrasena: '', confirmar: '' })
  const [errors, setErrors] = useState<Partial<CredForm>>({})
  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const update = (field: keyof CredForm, val: string) => {
    setForm((p) => ({ ...p, [field]: val }))
    if (errors[field]) setErrors((p) => ({ ...p, [field]: '' }))
  }

  const validate = () => {
    const e: Partial<CredForm> = {}
    if (!form.usuario.trim()) e.usuario = 'El usuario es obligatorio'
    if (!form.contrasena) e.contrasena = 'La contraseña es obligatoria'
    else if (form.contrasena.length < 6) e.contrasena = 'Mínimo 6 caracteres'
    if (!form.confirmar) e.confirmar = 'Confirmá la contraseña'
    else if (form.contrasena !== form.confirmar) e.confirmar = 'Las contraseñas no coinciden'
    return e
  }

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setConfirmOpen(true)
  }

  const handleConfirm = async () => {
    setConfirmOpen(false)
    setLoading(true)
    try {
      await apiFetch(endpoint, {
        method: 'PUT',
        body: JSON.stringify({ usuario: form.usuario, contrasena: form.contrasena }),
      })
      toast.success('Credenciales actualizadas correctamente')
      setForm({ usuario: '', contrasena: '', confirmar: '' })
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al actualizar credenciales')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="size-4 text-[#F59E0B]" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRequest} className="flex flex-col gap-4" noValidate>
            <div>
              <Label htmlFor={`${endpoint}-usuario`}>Nuevo usuario</Label>
              <Input
                id={`${endpoint}-usuario`}
                value={form.usuario}
                onChange={(e) => update('usuario', e.target.value)}
                placeholder="nombre de usuario"
                className="mt-1"
                aria-invalid={!!errors.usuario}
              />
              <FieldError msg={errors.usuario} />
            </div>
            <div>
              <Label htmlFor={`${endpoint}-pw`}>Nueva contraseña</Label>
              <div className="relative mt-1">
                <Input
                  id={`${endpoint}-pw`}
                  type={showPw ? 'text' : 'password'}
                  value={form.contrasena}
                  onChange={(e) => update('contrasena', e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="pr-10"
                  aria-invalid={!!errors.contrasena}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPw ? 'Ocultar' : 'Mostrar'}
                >
                  {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              <FieldError msg={errors.contrasena} />
            </div>
            <div>
              <Label htmlFor={`${endpoint}-confirm`}>Confirmar contraseña</Label>
              <div className="relative mt-1">
                <Input
                  id={`${endpoint}-confirm`}
                  type={showConfirm ? 'text' : 'password'}
                  value={form.confirmar}
                  onChange={(e) => update('confirmar', e.target.value)}
                  placeholder="Repetí la contraseña"
                  className="pr-10"
                  aria-invalid={!!errors.confirmar}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showConfirm ? 'Ocultar' : 'Mostrar'}
                >
                  {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              <FieldError msg={errors.confirmar} />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="bg-[#F59E0B] hover:bg-amber-600 text-white"
            >
              {loading && <LoadingSpinner size="sm" className="mr-2" />}
              Actualizar credenciales
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Confirmation dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldAlert className="size-5 text-[#F59E0B]" />
              Confirmar cambio
            </DialogTitle>
            <DialogDescription>
              ¿Estás seguro que querés cambiar las credenciales de <strong>{title}</strong>?
              Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogClose onClose={() => setConfirmOpen(false)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancelar</Button>
            <Button
              onClick={handleConfirm}
              className="bg-[#F59E0B] hover:bg-amber-600 text-white"
            >
              Sí, actualizar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default function CredencialesPage() {
  return (
    <ProtectedRoute roles={['administrador']}>
      <AppShell>
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <KeyRound className="size-6 text-[#F59E0B]" />
              Gestión de credenciales
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">Actualizá el usuario y contraseña del personal</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <CredencialesCard
              title="Credenciales del Bibliotecario"
              endpoint="/admin/credenciales/bibliotecario"
            />
            <CredencialesCard
              title="Credenciales del Administrador"
              endpoint="/admin/credenciales/administrador"
            />
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  )
}
