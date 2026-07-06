import { Router } from 'express';
import authRoutes from './auth.routes';
import libroRoutes from './libro.routes';
import prestamoRoutes from './prestamo.routes';
import adminRoutes from './admin.routes';

const router = Router();

router.get('/salud', (_req, res) => res.json({ estado: 'ok', timestamp: new Date().toISOString() }));

router.use('/auth', authRoutes);
router.use('/libros', libroRoutes);
router.use('/prestamos', prestamoRoutes);
router.use('/admin', adminRoutes);

export default router;
