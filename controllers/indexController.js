// ============================================================
// CONTROLADOR: indexController
// Responsabilidad: manejar la lógica de la ruta raíz "/".
// ============================================================

/**
 * GET /
 * Renderiza la página de inicio.
 */
export const getIndex = (req, res, next) => {
  res.render('Home', { title: 'Express MVC' });
};
