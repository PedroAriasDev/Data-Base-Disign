import { Request, Response, NextFunction } from 'express';
import { RolPrincipal } from '../types';

// Autoriza solo a los roles principales indicados (lector / bibliotecario / administrador).
// El subrol (alumno/docente/egresado) no afecta permisos: para este sistema
// los tres subroles de lector tienen los mismos privilegios de consulta.
export function autorizar(...rolesPermitidos: RolPrincipal[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ error: 'No tiene permisos para realizar esta operacion.' });
    }
    next();
  };
}
