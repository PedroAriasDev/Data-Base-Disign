'use client'

import { useEffect, useState } from 'react'
import { FileText, Check, X, RefreshCw } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { ErrorBanner } from '@/components/ErrorBanner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { apiFetch } from '@/lib/auth'

interface LogEntry {
  fecha_hora: string
  usuario: string
  metodo: string
  endpoint: string
  ip_origen: string
  resultado: boolean | string
}

function LogTable({ logs, loading, error }: { logs: LogEntry[]; loading: boolean; error: string }) {
  const [filter, setFilter] = useState('')

  const filtered = filter
    ? logs.filter(
        (l) =>
          l.endpoint?.toLowerCase().includes(filter.toLowerCase()) ||
          l.usuario?.toLowerCase().includes(filter.toLowerCase()),
      )
    : logs

  if (loading) return <LoadingSpinner fullPage />
  if (error) return <ErrorBanner message={error} />

  return (
    <div>
      <div className="mb-4">
        <Input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filtrar por endpoint o usuario..."
          className="max-w-xs"
        />
      </div>
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="size-10 mx-auto mb-3 opacity-30" />
          <p>{logs.length === 0 ? 'No hay registros disponibles.' : 'No hay resultados para el filtro aplicado.'}</p>
        </div>
      ) : (
        <Card>
          <CardContent className="p-0 pb-1">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha/hora</TableHead>
                  <TableHead>Usuario</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>Endpoint</TableHead>
                  <TableHead>IP origen</TableHead>
                  <TableHead>Resultado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((log, i) => {
                  const success = log.resultado === true || log.resultado === 'success' || log.resultado === '200'
                  return (
                    <TableRow key={i}>
                      <TableCell className="text-xs font-mono whitespace-nowrap">
                        {new Date(log.fecha_hora).toLocaleString('es-AR')}
                      </TableCell>
                      <TableCell className="text-sm font-medium">{log.usuario}</TableCell>
                      <TableCell>
                        <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${
                          log.metodo === 'GET' ? 'bg-blue-100 text-blue-700' :
                          log.metodo === 'POST' ? 'bg-green-100 text-green-700' :
                          log.metodo === 'PUT' ? 'bg-yellow-100 text-yellow-700' :
                          log.metodo === 'DELETE' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {log.metodo}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{log.endpoint}</TableCell>
                      <TableCell className="font-mono text-xs">{log.ip_origen}</TableCell>
                      <TableCell>
                        {success ? (
                          <Badge variant="success" className="gap-1">
                            <Check className="size-3" /> OK
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="gap-1">
                            <X className="size-3" /> Error
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function LogTab({ endpoint }: { endpoint: string }) {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchLogs = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch<LogEntry[]>(endpoint)
      // Sort newest first
      const sorted = Array.isArray(data)
        ? [...data].sort((a, b) => new Date(b.fecha_hora).getTime() - new Date(a.fecha_hora).getTime())
        : []
      setLogs(sorted)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar logs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint])

  return (
    <div>
      <div className="flex justify-end mb-3">
        <Button variant="outline" size="sm" onClick={fetchLogs} disabled={loading}>
          <RefreshCw className={`size-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </Button>
      </div>
      <LogTable logs={logs} loading={loading} error={error} />
    </div>
  )
}

export default function LogsPage() {
  return (
    <ProtectedRoute roles={['administrador']}>
      <AppShell>
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <FileText className="size-6 text-[#3B82F6]" />
              Logs del sistema
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">Registro de actividad de bibliotecarios y lectores</p>
          </div>

          <Tabs defaultValue="bibliotecario">
            <TabsList className="mb-6">
              <TabsTrigger value="bibliotecario">Log Bibliotecario</TabsTrigger>
              <TabsTrigger value="lectores">Log Lectores</TabsTrigger>
            </TabsList>
            <TabsContent value="bibliotecario">
              <LogTab endpoint="/admin/logs/bibliotecario" />
            </TabsContent>
            <TabsContent value="lectores">
              <LogTab endpoint="/admin/logs/lectores" />
            </TabsContent>
          </Tabs>
        </div>
      </AppShell>
    </ProtectedRoute>
  )
}
