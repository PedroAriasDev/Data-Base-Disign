import { Request, Response, NextFunction } from 'express';
import { verificarToken } from '../utils/jwt';

// Verifica el header "Authorization: Bearer <token>" y cuelga el usuario en req.usuario.
export function autenticar(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token no provisto.' });
  }
  try {
    req.usuario = verificarToken(header.slice(7));
    next();
  } catch {
    return res.status(401).json({ error: 'Token invalido o expirado.' });
  }
}
