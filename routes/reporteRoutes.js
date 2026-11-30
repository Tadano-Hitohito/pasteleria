import express from 'express';
import { showReportes } from '../controllers/reporteController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();
router.use(requireAdmin);
router.get('/', showReportes);

export default router;
