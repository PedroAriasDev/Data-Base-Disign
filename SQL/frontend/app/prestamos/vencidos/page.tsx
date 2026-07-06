'use client'

import { useState } from 'react'
import { Download, AlertTriangle, Search } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { ErrorBanner } from '@/components/ErrorBanner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { apiFetch } from '@/lib/auth'

interface PrestamoVencido {
  id_prestamo: number | string
  nombre_deudor: string
  cuil: string
  telefono: string
  titulo_libro: string
  isbn: string
  fecha_vencimiento: string
  dias_mora: number
}

function exportCSV(rows: PrestamoVencido[]) {
  const headers = ['ID préstamo', 'Nombre', 'CUIL', 'Teléfono', 'Libro', 'ISBN', 'Fecha vencimiento', 'Días de mora']
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.id_prestamo,
        `"${r.nombre_deudor}"`,
        r.cuil,
        r.telefono,
        `"${r.titulo_libro}"`,
        r.isbn,
        r.fecha_vencimiento,
        r.dias_mora,
      ].join(','),
    ),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `prestamos_vencidos_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function VencidosPage() {
  const today = new Date().toISOString().slice(0, 10)
  const [fecha, setFecha] = useState(today)
  const [prestamos, setPrestamos] = useState<PrestamoVencido[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  const handleConsultar = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch<PrestamoVencido[]>(`/prestamos/vencidos?fecha=${fecha}`)
      setPrestamos(Array.isArray(data) ? data : [])
      setSearched(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al consultar vencidos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ProtectedRoute roles={['bibliotecario']}>
      <AppShell>
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <AlertTriangle className="size-6 text-[#EF4444]" />
                Préstamos vencidos
              </h1>
              <p className="text-muted-foreground text-sm mt-0.5">Consultá los préstamos con mora por fecha</p>
            </div>
            {prestamos.length > 0 && (
              <Button
                variant="outline"
                onClick={() => exportCSV(prestamos)}
              >
                <Download className="size-4 mr-1.5" />
                Exportar CSV
              </Button>
            )}
          </div>

          <Card className="mb-6">
            <CardContent className="pt-5">
              <form onSubmit={handleConsultar} className="flex items-end gap-3">
                <div>
                  <Label htmlFor="fecha-vencidos">Fecha</Label>
                  <Input
                    id="fecha-vencidos"
                    type="date"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <Button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563EB] text-white">
                  {loading ? <LoadingSpinner size="sm" /> : <Search className="size-4" />}
                  <span className="ml-1.5">Consultar</span>
                </Button>
              </form>
            </CardContent>
          </Card>

          {error && <ErrorBanner message={error} className="mb-4" onDismiss={() => setError('')} />}
          {loading && <LoadingSpinner fullPage />}

          {!loading && searched && prestamos.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <AlertTriangle className="size-10 mx-auto mb-3 opacity-30" />
              <p>No hay préstamos vencidos para la fecha seleccionada.</p>
            </div>
          )}

          {!loading && prestamos.length > 0 && (
            <>
              <div className="mb-3 flex items-center gap-2">
                <Badge variant="destructive">{prestamos.length} préstamo{prestamos.length !== 1 ? 's' : ''} vencido{prestamos.length !== 1 ? 's' : ''}</Badge>
                <span className="text-sm text-muted-foreground">
                  — Filas rojas: mora mayor a 14 días
                </span>
              </div>
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID préstamo</TableHead>
                        <TableHead>Deudor</TableHead>
                        <TableHead>CUIL</TableHead>
                        <TableHead>Teléfono</TableHead>
                        <TableHead>Libro</TableHead>
                        <TableHead>ISBN</TableHead>
                        <TableHead>Vencimiento</TableHead>
                        <TableHead>Días de mora</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {prestamos.map((p) => (
                        <TableRow
                          key={p.id_prestamo}
                          className={p.dias_mora > 14 ? 'bg-red-50 hover:bg-red-100' : ''}
                        >
                          <TableCell className="font-mono text-xs font-medium">{p.id_prestamo}</TableCell>
                          <TableCell className="font-medium text-sm">{p.nombre_deudor}</TableCell>
                          <TableCell className="font-mono text-xs">{p.cuil}</TableCell>
                          <TableCell className="text-sm">{p.telefono}</TableCell>
                          <TableCell className="text-sm max-w-48 truncate">{p.titulo_libro}</TableCell>
                          <TableCell className="font-mono text-xs">{p.isbn}</TableCell>
                          <TableCell className="text-sm">
                            {new Date(p.fecha_vencimiento).toLocaleDateString('es-AR')}
                          </TableCell>
                          <TableCell>
                            <Badge variant={p.dias_mora > 14 ? 'destructive' : 'warning'}>
                              {p.dias_mora} día{p.dias_mora !== 1 ? 's' : ''}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  )
}
