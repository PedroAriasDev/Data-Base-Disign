import { Request, Response, NextFunction } from 'express';
import { pool } from '../config/db';

// Registra cada request en LOG_QUERY una vez que la respuesta termino de enviarse.
// No bloquea la respuesta al usuario (fire-and-forget) y nunca debe romper el flujo
// principal de la aplicacion si falla la escritura del log.
export function registrarConsulta(req: Request, res: Response, next: NextFunction) {
  res.on('finish', () => {
    const tipo = req.usuario?.rol ?? 'anonimo';
    const idUsuario = req.usuario?.id ?? null;
    const nombre = req.usuario?.nombre ?? null;

    const resumen = JSON.stringify({
      params: req.params,
      query: req.query,
      body: req.method === 'GET' ? undefined : sanitizarBody(req.body),
    }).slice(0, 1000);

    pool
      .query(
        `INSERT INTO LOG_QUERY
           (tipo_usuario, id_usuario, nombre_usuario, metodo_http, endpoint, query_resumen, ip_origen, exitosa)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [tipo, idUsuario, nombre, req.method, req.originalUrl, resumen, req.ip, res.statusCode < 400]
      )
      .catch((err) => console.error('No se pudo registrar el log de la consulta:', err.message));
  });
  next();
}

// Nunca persistir contrasenas en el log
function sanitizarBody(body: unknown) {
  if (!body || typeof body !== 'object') return body;
  const copia: Record<string, unknown> = { ...(body as Record<string, unknown>) };
  if ('contrasena' in copia) copia.contrasena = '***';
  return copia;
}
