// ============================================================
// RUTA: index
// Responsabilidad: solo define los endpoints y los conecta
//                  con el controlador correspondiente.
// ============================================================

import express from 'express';
import { getIndex } from '../controllers/indexController.js';

const router = express.Router();

/* GET / */
router.get('/', getIndex);

export default router;
