// ============================================================
// RUTA: users
// Responsabilidad: solo define los endpoints y los conecta
//                  con el controlador correspondiente.
// ============================================================

import express from 'express';
import { showForm, listUsers, createUser } from '../controllers/usersController.js';

const router = express.Router();

/* GET /users       → formulario para crear usuarios */
router.get('/', showForm);

/* POST /users      → crea un usuario */
router.post('/', createUser);

/* GET /users/list  → lista de usuarios (registros) */
router.get('/list', listUsers);

export default router;
