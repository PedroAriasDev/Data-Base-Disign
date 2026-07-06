import nodemailer from 'nodemailer';
import { env } from '../config/env';

const transporter = nodemailer.createTransport({
  host: env.smtp.host,
  port: env.smtp.port,
  secure: env.smtp.port === 465,
  auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
});

// Se invoca de forma asincrona (sin bloquear la respuesta del bibliotecario)
// cuando se agrega un libro nuevo y hay lectores a notificar.
export async function notificarNuevoLibro(emails: string[], tituloLibro: string) {
  if (emails.length === 0) return;
  await Promise.allSettled(
    emails.map((email) =>
      transporter.sendMail({
        from: env.smtp.from,
        to: email,
        subject: `Nuevo libro disponible: ${tituloLibro}`,
        text:
          `Hola,\n\nTe avisamos que la biblioteca incorporo "${tituloLibro}", ` +
          `de un autor del cual ya leiste todos los libros disponibles. ¡Te puede interesar!\n\n` +
          `Biblioteca Universitaria`,
      })
    )
  );
}
