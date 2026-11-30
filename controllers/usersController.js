// ============================================================
// CONTROLADOR: usersController
// Responsabilidad: manejar la lógica de las rutas "/users".
// ============================================================

import { User } from '../models/index.js';

/**
 * GET /users
 * Muestra el formulario de creación de usuarios.
 */
export const showForm = (req, res, next) => {
  res.render('users/index', { title: 'Crear usuario' });
};

/**
 * POST /users
 * Crea un nuevo usuario y redirige a la lista.
 */
export const createUser = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    await User.create({ name, email });
    res.redirect('/users/list');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /users/list
 * Lista todos los usuarios (registros).
 */
export const listUsers = async (req, res, next) => {
  try {
    const users = await User.getAll();
    res.render('users/show', { title: 'Registros de usuarios', users });
  } catch (err) {
    next(err);
  }
};
