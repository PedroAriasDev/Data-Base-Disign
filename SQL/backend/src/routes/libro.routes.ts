import { Router } from 'express';
import { autenticar } from '../middleware/auth.middleware';
import { autorizar } from '../middleware/role.middleware';
import { registrarConsulta } from '../middleware/logger.middleware';
import { buscarLibros, estadoDeEjemplares, crearLibro, emailsANotificar } from '../services/libro.service';
import { notificarNuevoLibro } from '../services/email.service';

const router = Router();
router.use(autenticar, registrarConsulta);

// Alumnos, docentes, egresados (rol 'lector') y bibliotecario pueden consultar el catalogo.
router.get('/', autorizar('lector', 'bibliotecario'), async (req, res, next) => {
  try {
    const { titulo, autor, tema } = req.query as Record<string, string>;
    res.json(await buscarLibros({ titulo, autor, tema }));
  } catch (err) {
    next(err);
  }
});

router.get('/:id/estado', autorizar('lector', 'bibliotecario'), async (req, res, next) => {
  try {
    res.json(await estadoDeEjemplares(Number(req.params.id)));
  } catch (err) {
    next(err);
  }
});

// Solo el bibliotecario agrega libros nuevos a la BD.
// Al crearlo, se calculan los lectores a notificar y se les envia el email
// de forma asincrona (no bloquea la respuesta al bibliotecario).
router.post('/', autorizar('bibliotecario'), async (req, res, next) => {
  try {
    const { id_libro } = await crearLibro(req.body);
    const emails = await emailsANotificar(id_libro);
    notificarNuevoLibro(emails, req.body.titulo).catch((e) =>
      console.error('Error enviando emails de notificacion:', e)
    );
    res.status(201).json({ id_libro, notificados: emails.length });
  } catch (err) {
    next(err);
  }
});

export default router;
