import express from 'express';
import { listDistribuidores, showCreateDistribuidor, createDistribuidor, showEditDistribuidor, updateDistribuidor, deleteDistribuidor } from '../controllers/distribuidorController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();
router.use(requireAdmin);
router.get('/', listDistribuidores);
router.get('/nuevo', showCreateDistribuidor);
router.post('/nuevo', createDistribuidor);
router.get('/editar/:id', showEditDistribuidor);
router.post('/editar/:id', updateDistribuidor);
router.post('/eliminar/:id', deleteDistribuidor);

export default router;
