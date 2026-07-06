import { Router } from 'express';
import { registrarLector, loginLector, loginBibliotecario, loginAdministrador } from '../services/auth.service';
import { registrarConsulta } from '../middleware/logger.middleware';

const router = Router();
router.use(registrarConsulta); // se loguea como 'anonimo' (todavia no hay token)

// Registro publico desde la landing: el formulario pide campos distintos
// segun datos.rol ('alumno' | 'docente' | 'egresado'), resuelto en auth.service.
router.post('/registro', async (req, res, next) => {
  try {
    const resultado = await registrarLector(req.body);
    res.status(201).json(resultado);
  } catch (err) {
    next(err);
  }
});

router.post('/login/lector', async (req, res, next) => {
  try {
    const { email, contrasena } = req.body;
    res.json(await loginLector(email, contrasena));
  } catch (err) {
    next(err);
  }
});

router.post('/login/bibliotecario', async (req, res, next) => {
  try {
    const { usuario, contrasena } = req.body;
    res.json(await loginBibliotecario(usuario, contrasena));
  } catch (err) {
    next(err);
  }
});

router.post('/login/administrador', async (req, res, next) => {
  try {
    const { usuario, contrasena } = req.body;
    res.json(await loginAdministrador(usuario, contrasena));
  } catch (err) {
    next(err);
  }
});

export default router;
