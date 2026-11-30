import Venta from '../models/Venta.js';

const ventas = [
  { id: 'V-1042', fecha: '18 ago 2026', cliente: 'Ana Lopez', productos: 'Fresas y crema x1', total: 480, metodo: 'Tarjeta', estado: 'Completada' },
  { id: 'V-1041', fecha: '18 ago 2026', cliente: 'Carlos Ruiz', productos: 'Chocolate artesanal x1', total: 520, metodo: 'Efectivo', estado: 'Completada' },
  { id: 'V-1040', fecha: '17 ago 2026', cliente: 'Sofia Perez', productos: 'Vainilla y frutos x1', total: 460, metodo: 'Transferencia', estado: 'Pendiente' },
];

export const listVentas = async (req, res, next) => {
  try {
    const data = process.env.DB_ENABLED === 'true' ? await Venta.getAll() : ventas;
    res.render('ventas/index', { title: 'Ventas', ventas: data });
  } catch (error) { next(error); }
};

export const showCreateVenta = async (req, res, next) => {
  try {
    const productos = process.env.DB_ENABLED === 'true' ? await Venta.getCatalogo() : [];
    res.render('ventas/create', { title: 'Nueva venta', productos });
  } catch (error) { next(error); }
};

export const createVenta = async (req, res, next) => {
  try {
    await Venta.create({ ...req.body, usuarioEmail: req.session.admin.email });
    res.redirect('/ventas');
  } catch (error) { next(error); }
};
