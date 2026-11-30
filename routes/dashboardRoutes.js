import express from 'express';
import { showDashboard } from '../controllers/dashboardController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();
router.use(requireAdmin);
router.get('/', showDashboard);

export default router;
