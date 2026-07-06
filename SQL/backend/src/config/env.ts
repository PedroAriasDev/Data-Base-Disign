import dotenv from 'dotenv';
dotenv.config();

function obligatoria(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) {
    throw new Error(`Falta configurar la variable de entorno "${nombre}" (ver .env.example).`);
  }
  return valor;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: obligatoria('DATABASE_URL'),
  jwtSecret: obligatoria('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.SMTP_FROM ?? 'Biblioteca Universitaria <no-reply@biblioteca.edu.ar>',
  },
};
