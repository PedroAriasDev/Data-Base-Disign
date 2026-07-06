'use client'

import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { BarChart2, Search } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { ErrorBanner } from '@/components/ErrorBanner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { apiFetch } from '@/lib/auth'

interface EstadisticaRow {
  criterio: string
  prestamos_mes_actual: number
  prestamos_anio_anterior: number
}

const currentYear = new Date().getFullYear()
const months = [
  { value: '1', label: 'Enero' }, { value: '2', label: 'Febrero' },
  { value: '3', label: 'Marzo' }, { value: '4', label: 'Abril' },
  { value: '5', label: 'Mayo' }, { value: '6', label: 'Junio' },
  { value: '7', label: 'Julio' }, { value: '8', label: 'Agosto' },
  { value: '9', label: 'Septiembre' }, { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' }, { value: '12', label: 'Diciembre' },
]

export default function EstadisticasPage() {
  const [anio, setAnio] = useState(String(currentYear))
  const [mes, setMes] = useState(String(new Date().getMonth() + 1))
  const [criterio, setCriterio] = useState('titulo')
  const [data, setData] = useState<EstadisticaRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  const handleConsultar = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const result = await apiFetch<EstadisticaRow[]>(
        `/admin/estadisticas?anio=${anio}&mes=${mes}&criterio=${criterio}`,
      )
      setData(Array.isArray(result) ? result : [])
      setSearched(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al obtener estadísticas')
    } finally {
      setLoading(false)
    }
  }

  const variacion = (row: EstadisticaRow) => {
    if (row.prestamos_anio_anterior === 0) return null
    return ((row.prestamos_mes_actual - row.prestamos_anio_anterior) / row.prestamos_anio_anterior * 100).toFixed(1)
  }

  return (
    <ProtectedRoute roles={['administrador']}>
      <AppShell>
        <div className="max-w-5xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <BarChart2 className="size-6 text-[#3B82F6]" />
              Estadísticas de préstamos
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">Comparativa mensual vs año anterior</p>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-5">
              <form onSubmit={handleConsultar} className="flex flex-wrap items-end gap-3">
                <div>
                  <Label htmlFor="anio">Año</Label>
                  <Input
                    id="anio"
                    type="number"
                    value={anio}
                    onChange={(e) => setAnio(e.target.value)}
                    min={2000}
                    max={currentYear}
                    className="mt-1 w-28"
                  />
                </div>
                <div>
                  <Label htmlFor="mes">Mes</Label>
                  <Select
                    id="mes"
                    value={mes}
                    onChange={(e) => setMes(e.target.value)}
                    className="mt-1 w-36"
                  >
                    {months.map((m) => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="criterio">Criterio</Label>
                  <Select
                    id="criterio"
                    value={criterio}
                    onChange={(e) => setCriterio(e.target.value)}
                    className="mt-1 w-36"
                  >
                    <option value="titulo">Título</option>
                    <option value="autor">Autor</option>
                    <option value="editorial">Editorial</option>
                    <option value="tema">Tema</option>
                  </Select>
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

          {!loading && searched && data.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <BarChart2 className="size-10 mx-auto mb-3 opacity-30" />
              <p>No hay datos para los filtros seleccionados.</p>
            </div>
          )}

          {!loading && data.length > 0 && (
            <>
              {/* Bar chart */}
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-base">
                    Préstamos por {criterio} — {months.find((m) => m.value === mes)?.label} {anio} vs {Number(anio) - 1}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis
                        dataKey="criterio"
                        tick={{ fontSize: 11 }}
                        angle={-35}
                        textAnchor="end"
                        interval={0}
                      />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend verticalAlign="top" />
                      <Bar dataKey="prestamos_mes_actual" name="Mes actual" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="prestamos_anio_anterior" name="Año anterior" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Table */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Detalle</CardTitle>
                </CardHeader>
                <CardContent className="p-0 pb-1">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="capitalize">{criterio}</TableHead>
                        <TableHead>Mes actual</TableHead>
                        <TableHead>Año anterior</TableHead>
                        <TableHead>Variación %</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.map((row, i) => {
                        const v = variacion(row)
                        const vNum = v !== null ? parseFloat(v) : null
                        return (
                          <TableRow key={i}>
                            <TableCell className="font-medium text-sm">{row.criterio}</TableCell>
                            <TableCell>{row.prestamos_mes_actual}</TableCell>
                            <TableCell>{row.prestamos_anio_anterior}</TableCell>
                            <TableCell>
                              {vNum !== null ? (
                                <span
                                  className={`font-semibold ${vNum >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'}`}
                                >
                                  {vNum >= 0 ? '+' : ''}{vNum}%
                                </span>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })}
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
