'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { BookOpen, AlertTriangle } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { ErrorBanner } from '@/components/ErrorBanner'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { apiFetch } from '@/lib/auth'

type EstadoEjemplar = 'Disponible' | 'En préstamo' | 'Vencido' | 'Solo consulta en sala' | string

interface Ejemplar {
  cod_ejemplar: string | number
  isbn: string
  estanteria: string
  estado: EstadoEjemplar
  fecha_devolucion_esperada?: string
  lector_actual?: string
}

interface LibroEstado {
  id: number
  titulo: string
  editorial?: string
  idioma?: string
  autores?: string[]
  ejemplares: Ejemplar[]
}

function EstadoBadge({ estado }: { estado: EstadoEjemplar }) {
  if (estado === 'Disponible') return <Badge variant="success">Disponible</Badge>
  if (estado === 'En préstamo') return <Badge variant="blue">En préstamo</Badge>
  if (estado === 'Vencido') {
    return (
      <Badge variant="destructive" className="gap-1">
        <AlertTriangle className="size-3" />
        Vencido
      </Badge>
    )
  }
  if (estado === 'Solo consulta en sala') return <Badge variant="warning">Solo consulta en sala</Badge>
  return <Badge variant="secondary">{estado}</Badge>
}

export default function LibroDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const [libro, setLibro] = useState<LibroEstado | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    apiFetch<LibroEstado>(`/libros/${id}/estado`)
      .then(setLibro)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Error al cargar el libro'))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <ProtectedRoute roles={['lector', 'bibliotecario']}>
      <AppShell>
        <div className="max-w-4xl mx-auto">
          {loading && <LoadingSpinner fullPage />}
          {error && <ErrorBanner message={error} />}

          {!loading && libro && (
            <>
              {/* Header */}
              <div className="flex items-start gap-4 mb-6">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#3B82F6]/10">
                  <BookOpen className="size-6 text-[#3B82F6]" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground text-balance">{libro.titulo}</h1>
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {libro.editorial && (
                      <span className="text-sm text-muted-foreground">{libro.editorial}</span>
                    )}
                    {libro.idioma && (
                      <>
                        <span className="text-muted-foreground">·</span>
                        <span className="text-sm text-muted-foreground">{libro.idioma}</span>
                      </>
                    )}
                    {libro.autores && libro.autores.length > 0 && (
                      <>
                        <span className="text-muted-foreground">·</span>
                        <span className="text-sm text-muted-foreground">{libro.autores.join(', ')}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Ejemplares table */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">
                    Ejemplares ({libro.ejemplares?.length ?? 0})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0 pb-1">
                  {(!libro.ejemplares || libro.ejemplares.length === 0) ? (
                    <p className="text-center py-10 text-muted-foreground text-sm">
                      No hay ejemplares registrados para este libro.
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Cód. ejemplar</TableHead>
                          <TableHead>ISBN</TableHead>
                          <TableHead>Estantería</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead>Fecha devolución esp.</TableHead>
                          <TableHead>Lector actual</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {libro.ejemplares.map((ej) => (
                          <TableRow key={ej.cod_ejemplar}>
                            <TableCell className="font-mono text-xs font-medium">
                              {ej.cod_ejemplar}
                            </TableCell>
                            <TableCell className="font-mono text-xs">{ej.isbn}</TableCell>
                            <TableCell className="text-sm">{ej.estanteria}</TableCell>
                            <TableCell>
                              <EstadoBadge estado={ej.estado} />
                            </TableCell>
                            <TableCell className="text-sm">
                              {ej.fecha_devolucion_esperada
                                ? new Date(ej.fecha_devolucion_esperada).toLocaleDateString('es-AR')
                                : '—'}
                            </TableCell>
                            <TableCell className="text-sm">
                              {ej.lector_actual ?? '—'}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  )
}
