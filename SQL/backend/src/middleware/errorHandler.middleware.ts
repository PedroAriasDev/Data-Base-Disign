import { Request, Response, NextFunction } from 'express';

interface ErrorConEstado extends Error {
  status?: number;
}

// Middleware final: centraliza el formato de errores devueltos por la API.
export function manejarErrores(err: ErrorConEstado, _req: Request, res: Response, _next: NextFunction) {
  console.error(err);
  const status = err.status ?? 500;
  const mensaje = status === 500 ? 'Error interno del servidor.' : err.message;
  res.status(status).json({ error: mensaje });
}
