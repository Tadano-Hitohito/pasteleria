import { Producto } from '../models/index.js';

const productos = [
  { id: 1, nombre: 'Fresas y crema', categoria: 'Pastel entero', precio: 480, stock: 6, estado: 'Disponible' },
  { id: 2, nombre: 'Chocolate artesanal', categoria: 'Pastel entero', precio: 520, stock: 4, estado: 'Disponible' },
  { id: 3, nombre: 'Vainilla y frutos', categoria: 'Pastel entero', precio: 460, stock: 2, estado: 'Pocas piezas' },
  { id: 4, nombre: 'Mini cupcakes', categoria: 'Caja de 6', precio: 210, stock: 10, estado: 'Disponible' },
];

export const listProductos = async (req, res, next) => {
  try {
    let productosPagina = productos;

    if (process.env.DB_ENABLED === 'true') {
      const productosDb = await Producto.getAllAdmin();
      productosPagina = productosDb.map((producto) => ({
        id: producto.id,
        nombre: producto.nombre,
        categoria: 'Pastel artesanal',
        precio: Number(producto.precio_venta),
        stock: producto.activo ? 'Activo' : 'Inactivo',
        activo: Boolean(producto.activo),
        estado: producto.activo ? 'Disponible' : 'Inactivo',
      }));
    }

    res.render('productos/index', { title: 'Productos', productos: productosPagina });
  } catch (error) {
    next(error);
  }
};

export const showCreateProducto = (req, res) => {
  res.render('productos/create', { title: 'Nuevo producto', producto: null });
};

export const createProducto = async (req, res, next) => {
  try {
    const { nombre, precioVenta, descripcion } = req.body;
    await Producto.create({ nombre, precioVenta, descripcion });
    return res.redirect('/productos');
  } catch (error) {
    return next(error);
  }
};

export const showEditProducto = async (req, res, next) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) return res.status(404).render('error', { message: 'Producto no encontrado', error: { status: 404 } });
    return res.render('productos/create', { title: 'Editar producto', producto });
  } catch (error) {
    return next(error);
  }
};

export const updateProducto = async (req, res, next) => {
  try {
    const { nombre, precioVenta, descripcion } = req.body;
    await Producto.update(req.params.id, { nombre, precioVenta, descripcion });
    return res.redirect('/productos');
  } catch (error) {
    return next(error);
  }
};

export const deleteProducto = async (req, res, next) => {
  try {
    await Producto.deactivate(req.params.id);
    return res.redirect('/productos');
  } catch (error) {
    return next(error);
  }
};

export const activateProducto = async (req, res, next) => {
  try {
    await Producto.activate(req.params.id);
    return res.redirect('/productos');
  } catch (error) {
    return next(error);
  }
};

export const deleteProductoPermanently = async (req, res, next) => {
  try {
    await Producto.deletePermanently(req.params.id);
    return res.redirect('/productos');
  } catch (error) {
    return next(error);
  }
};
