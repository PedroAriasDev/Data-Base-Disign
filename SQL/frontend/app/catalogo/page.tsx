'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Search, Plus, BookOpen } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { ErrorBanner } from '@/components/ErrorBanner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose,
} from '@/components/ui/dialog'
import { getAuth, apiFetch } from '@/lib/auth'

interface Libro {
  id: number
  titulo: string
  editorial: string
  idioma: string
  disponibles: number
  autores?: string[]
}

function AddBookDialog({ open, onClose, onSuccess }: {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const [titulo, setTitulo] = useState('')
  const [editorial, setEditorial] = useState('')
  const [idioma, setIdioma] = useState('')
  const [autoresInput, setAutoresInput] = useState('')
  const [autores, setAutores] = useState<string[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const addAutor = () => {
    const val = autoresInput.trim()
    if (!val) return
    setAutores((prev) => [...prev, val])
    setAutoresInput('')
  }

  const removeAutor = (i: number) => setAutores((prev) => prev.filter((_, idx) => idx !== i))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!titulo.trim()) e.titulo = 'El título es obligatorio'
    if (!editorial.trim()) e.editorial = 'La editorial es obligatoria'
    if (!idioma.trim()) e.idioma = 'El idioma es obligatorio'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setLoading(true)
    try {
      const data = await apiFetch<{ lectores_notificados?: number }>('/libros', {
        method: 'POST',
        body: JSON.stringify({ titulo, editorial, idioma, autores }),
      })
      const notif = data.lectores_notificados ?? 0
      toast.success(`Libro agregado. ${notif} lector${notif !== 1 ? 'es' : ''} notificado${notif !== 1 ? 's' : ''} por email`)
      onSuccess()
      onClose()
      setTitulo(''); setEditorial(''); setIdioma(''); setAutores([])
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error al agregar libro')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Agregar libro</DialogTitle>
          <DialogDescription>Completá los datos del nuevo libro para el catálogo</DialogDescription>
        </DialogHeader>
        <DialogClose onClose={onClose} />
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2" noValidate>
          <div>
            <Label htmlFor="add-titulo">Título</Label>
            <Input
              id="add-titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Título del libro"
              className="mt-1"
              aria-invalid={!!errors.titulo}
            />
            {errors.titulo && <p className="text-xs text-[#EF4444] mt-1">{errors.titulo}</p>}
          </div>
          <div>
            <Label htmlFor="add-editorial">Editorial</Label>
            <Input
              id="add-editorial"
              value={editorial}
              onChange={(e) => setEditorial(e.target.value)}
              placeholder="Editorial"
              className="mt-1"
              aria-invalid={!!errors.editorial}
            />
            {errors.editorial && <p className="text-xs text-[#EF4444] mt-1">{errors.editorial}</p>}
          </div>
          <div>
            <Label htmlFor="add-idioma">Idioma</Label>
            <Input
              id="add-idioma"
              value={idioma}
              onChange={(e) => setIdioma(e.target.value)}
              placeholder="Español"
              className="mt-1"
              aria-invalid={!!errors.idioma}
            />
            {errors.idioma && <p className="text-xs text-[#EF4444] mt-1">{errors.idioma}</p>}
          </div>
          <div>
            <Label>Autores</Label>
            <div className="flex gap-2 mt-1">
              <Input
                value={autoresInput}
                onChange={(e) => setAutoresInput(e.target.value)}
                placeholder="Nombre del autor"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addAutor() } }}
              />
              <Button type="button" variant="outline" onClick={addAutor}>Agregar</Button>
            </div>
            {autores.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {autores.map((a, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 rounded-full bg-[#3B82F6]/10 px-2.5 py-0.5 text-xs text-[#3B82F6] border border-[#3B82F6]/20"
                  >
                    {a}
                    <button
                      type="button"
                      onClick={() => removeAutor(i)}
                      className="text-[#3B82F6] hover:text-red-500 ml-1"
                      aria-label={`Quitar ${a}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] text-white">
              {loading && <LoadingSpinner size="sm" className="mr-2" />}
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function BookCard({ libro }: { libro: Libro }) {
  const router = useRouter()
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-5 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#3B82F6]/10">
            <BookOpen className="size-4 text-[#3B82F6]" />
          </div>
          {libro.disponibles > 0 ? (
            <Badge variant="success">{libro.disponibles} disponible{libro.disponibles !== 1 ? 's' : ''}</Badge>
          ) : (
            <Badge variant="destructive">Sin ejemplares</Badge>
          )}
        </div>
        <div>
          <h3 className="font-semibold text-foreground leading-snug line-clamp-2">{libro.titulo}</h3>
          <p className="text-xs text-muted-foreground mt-1">
            {libro.editorial} · {libro.idioma}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-auto"
          onClick={() => router.push(`/libros/${libro.id}`)}
        >
          Ver detalle
        </Button>
      </CardContent>
    </Card>
  )
}

export default function CatalogoPage() {
  const auth = getAuth()
  const [titulo, setTitulo] = useState('')
  const [autor, setAutor] = useState('')
  const [tema, setTema] = useState('')
  const [libros, setLibros] = useState<Libro[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (titulo) params.set('titulo', titulo)
      if (autor) params.set('autor', autor)
      if (tema) params.set('tema', tema)
      const data = await apiFetch<Libro[]>(`/libros?${params.toString()}`)
      setLibros(Array.isArray(data) ? data : [])
      setSearched(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al buscar libros')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ProtectedRoute roles={['lector', 'bibliotecario']}>
      <AppShell>
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Catálogo de libros</h1>
              <p className="text-muted-foreground text-sm mt-0.5">Buscá por título, autor o tema</p>
            </div>
            {auth?.user.rol === 'bibliotecario' && (
              <Button
                onClick={() => setDialogOpen(true)}
                className="bg-[#3B82F6] hover:bg-[#2563EB] text-white"
              >
                <Plus className="size-4 mr-1.5" />
                Agregar libro
              </Button>
            )}
          </div>

          {/* Search form */}
          <Card className="mb-6">
            <CardContent className="pt-5">
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <Label htmlFor="search-titulo" className="sr-only">Título</Label>
                  <Input
                    id="search-titulo"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Buscar por título..."
                  />
                </div>
                <div className="flex-1">
                  <Label htmlFor="search-autor" className="sr-only">Autor</Label>
                  <Input
                    id="search-autor"
                    value={autor}
                    onChange={(e) => setAutor(e.target.value)}
                    placeholder="Autor..."
                  />
                </div>
                <div className="flex-1">
                  <Label htmlFor="search-tema" className="sr-only">Tema</Label>
                  <Input
                    id="search-tema"
                    value={tema}
                    onChange={(e) => setTema(e.target.value)}
                    placeholder="Tema..."
                  />
                </div>
                <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] text-white shrink-0">
                  {loading ? <LoadingSpinner size="sm" /> : <Search className="size-4" />}
                  <span className="ml-1.5">Buscar</span>
                </Button>
              </form>
            </CardContent>
          </Card>

          {error && <ErrorBanner message={error} className="mb-4" onDismiss={() => setError('')} />}

          {loading && <LoadingSpinner fullPage />}

          {!loading && searched && libros.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <BookOpen className="size-12 mx-auto mb-3 opacity-30" />
              <p>No se encontraron libros con esos criterios.</p>
            </div>
          )}

          {!loading && libros.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {libros.map((libro) => (
                <BookCard key={libro.id} libro={libro} />
              ))}
            </div>
          )}

          {!searched && !loading && (
            <div className="text-center py-16 text-muted-foreground">
              <Search className="size-12 mx-auto mb-3 opacity-30" />
              <p>Realizá una búsqueda para ver los libros disponibles.</p>
            </div>
          )}
        </div>

        <AddBookDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onSuccess={() => {
            if (titulo || autor || tema) {
              // re-trigger search
              const form = document.querySelector('form')
              form?.requestSubmit()
            }
          }}
        />
      </AppShell>
    </ProtectedRoute>
  )
}
