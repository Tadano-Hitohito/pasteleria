import express from 'express';
import { showLogin, login, logout } from '../controllers/adminController.js';

const router = express.Router();

router.get('/login', showLogin);
router.post('/login', login);
router.post('/logout', logout);

export default router;
