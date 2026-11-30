import express from 'express';
import { listMateriales, showCreateMaterial, createMaterial, showEditMaterial, updateMaterial, deleteMaterial } from '../controllers/materialController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();
router.use(requireAdmin);
router.get('/', listMateriales);
router.get('/nuevo', showCreateMaterial);
router.post('/nuevo', createMaterial);
router.get('/editar/:id', showEditMaterial);
router.post('/editar/:id', updateMaterial);
router.post('/eliminar/:id', deleteMaterial);

export default router;
