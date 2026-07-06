export type RolPrincipal = 'lector' | 'bibliotecario' | 'administrador';
export type RolLector = 'alumno' | 'docente' | 'egresado';

export interface JwtPayload {
  id: number;
  rol: RolPrincipal;
  subrol?: RolLector;
  nombre: string;
}

// Extiende Express.Request para poder colgar el usuario autenticado
declare global {
  namespace Express {
    interface Request {
      usuario?: JwtPayload;
    }
  }
}

export {};
