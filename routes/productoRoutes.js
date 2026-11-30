import express from 'express';
import { listProductos, showCreateProducto, createProducto, showEditProducto, updateProducto, deleteProducto, activateProducto, deleteProductoPermanently } from '../controllers/productoController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();
router.use(requireAdmin);
router.get('/', listProductos);
router.get('/nuevo', showCreateProducto);
router.post('/nuevo', createProducto);
router.get('/editar/:id', showEditProducto);
router.post('/editar/:id', updateProducto);
router.post('/eliminar/:id', deleteProducto);
router.post('/activar/:id', activateProducto);
router.post('/eliminar-permanente/:id', deleteProductoPermanently);

export default router;
