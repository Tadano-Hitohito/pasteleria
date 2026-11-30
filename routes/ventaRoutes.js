import express from 'express';
import { listVentas, showCreateVenta, createVenta } from '../controllers/ventaController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();
router.use(requireAdmin);
router.get('/', listVentas);
router.get('/nueva', showCreateVenta);
router.post('/nueva', createVenta);

export default router;
