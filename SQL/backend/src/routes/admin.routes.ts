import { Router } from 'express';
import { autenticar } from '../middleware/auth.middleware';
import { autorizar } from '../middleware/role.middleware';
import { registrarConsulta } from '../middleware/logger.middleware';
import {
  estadisticaMensual,
  obtenerLogs,
  actualizarCredencialesBibliotecario,
  actualizarCredencialesAdministrador,
} from '../services/admin.service';

const router = Router();
// Todo este modulo es exclusivo del administrador.
router.use(autenticar, autorizar('administrador'), registrarConsulta);

router.get('/estadisticas', async (req, res, next) => {
  try {
    const { anio, mes, criterio } = req.query;
    res.json(await estadisticaMensual(Number(anio), Number(mes), String(criterio ?? 'titulo')));
  } catch (err) {
    next(err);
  }
});

// Log "especifico" del bibliotecario
router.get('/logs/bibliotecario', async (_req, res, next) => {
  try {
    res.json(await obtenerLogs('bibliotecario'));
  } catch (err) {
    next(err);
  }
});

// Log "general" de los lectores
router.get('/logs/lectores', async (_req, res, next) => {
  try {
    res.json(await obtenerLogs('lector'));
  } catch (err) {
    next(err);
  }
});

router.get('/logs', async (_req, res, next) => {
  try {
    res.json(await obtenerLogs('todos'));
  } catch (err) {
    next(err);
  }
});

// Las 4 variables configurables por el administrador
router.put('/credenciales/bibliotecario', async (req, res, next) => {
  try {
    await actualizarCredencialesBibliotecario(req.body.usuario, req.body.contrasena);
    res.json({ mensaje: 'Credenciales del bibliotecario actualizadas.' });
  } catch (err) {
    next(err);
  }
});

router.put('/credenciales/administrador', async (req, res, next) => {
  try {
    await actualizarCredencialesAdministrador(req.body.usuario, req.body.contrasena);
    res.json({ mensaje: 'Credenciales del administrador actualizadas.' });
  } catch (err) {
    next(err);
  }
});

export default router;
