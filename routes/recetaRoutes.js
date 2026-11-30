import express from 'express';
import { listRecetas, showCreateReceta, createReceta, showEditReceta, updateReceta, deleteReceta } from '../controllers/recetaController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();
router.use(requireAdmin);
router.get('/', listRecetas);
router.get('/nueva', showCreateReceta);
router.post('/nueva', createReceta);
router.get('/editar/:id', showEditReceta);
router.post('/editar/:id', updateReceta);
router.post('/eliminar/:id', deleteReceta);

export default router;
