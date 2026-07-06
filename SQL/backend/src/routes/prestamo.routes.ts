import { Router } from 'express';
import { autenticar } from '../middleware/auth.middleware';
import { autorizar } from '../middleware/role.middleware';
import { registrarConsulta } from '../middleware/logger.middleware';
import { registrarPrestamo, registrarDevolucion, prestamosVencidos } from '../services/prestamo.service';

const router = Router();
// Todo este modulo es exclusivo del bibliotecario.
router.use(autenticar, autorizar('bibliotecario'), registrarConsulta);

router.post('/', async (req, res, next) => {
  try {
    const { num_lector, cod_ejemplares } = req.body;
    await registrarPrestamo(num_lector, cod_ejemplares);
    res.status(201).json({ mensaje: 'Prestamo registrado correctamente.' });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/devolucion', async (req, res, next) => {
  try {
    await registrarDevolucion(Number(req.params.id));
    res.json({ mensaje: 'Devolucion registrada correctamente.' });
  } catch (err) {
    next(err);
  }
});

router.get('/vencidos', async (req, res, next) => {
  try {
    res.json(await prestamosVencidos(req.query.fecha as string | undefined));
  } catch (err) {
    next(err);
  }
});

export default router;
