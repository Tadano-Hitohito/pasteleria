import { Producto, Distribuidor, Material, Reporte } from '../models/index.js';

const resumen = {
  ingresosMes: 18450,
  pedidos: 86,
  produccion: 12,
  clientes: 24,
};

export const showDashboard = async (req, res, next) => {
  try {
    let productoDestacado = null;
    let topProductos = [
      { nombre: 'Fresas y crema', ventas: 42, imagen: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=120&q=80' },
      { nombre: 'Chocolate artesanal', ventas: 31, imagen: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=120&q=80' },
      { nombre: 'Vainilla y frutos', ventas: 24, imagen: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=120&q=80' },
    ];
    let distribuidores = [];
    let inventarioBajo = [
      { nombre: 'Mantequilla', stock: '1.5 kg', estado: 'Bajo' },
      { nombre: 'Crema para batir', stock: '2 l', estado: 'Reponer' },
      { nombre: 'Harina de trigo', stock: '4 kg', estado: 'Bajo' },
    ];

    if (process.env.DB_ENABLED === 'true') {
      const productosDb = await Producto.getAll();
      const productosVendidos = await Reporte.getProductosMasVendidos();
      distribuidores = await Distribuidor.getDashboard();
      const materialesBajos = await Material.getLowStock();
      inventarioBajo = materialesBajos.map((material) => ({
        nombre: material.nombre,
        stock: `${material.stock_actual} ${material.unidad_medida}`,
        estado: material.estado,
      }));
      const productosConVentas = productosVendidos
        .filter((producto) => Number(producto.unidades) > 0)
        .map((producto) => ({
          nombre: producto.nombre,
          ventas: Number(producto.unidades),
          imagen: '/images/pgnew.jpg',
        }));
      topProductos = productosConVentas.length
        ? productosConVentas
        : productosDb.slice(0, 3).map((producto) => ({
          nombre: producto.nombre,
          ventas: 0,
          imagen: '/images/pgnew.jpg',
        }));
      productoDestacado = productosVendidos[0]
        ? { nombre: productosVendidos[0].nombre, ventas: Number(productosVendidos[0].unidades) }
        : null;
    }

    res.render('dashboard', {
      title: 'Dashboard',
      assistantMode: process.env.GEMINI_API_KEY ? 'gemini' : 'local',
      resumen,
    revenue: [
      { mes: 'Mar', valor: 42 },
      { mes: 'Abr', valor: 58 },
      { mes: 'May', valor: 49 },
      { mes: 'Jun', valor: 76 },
      { mes: 'Jul', valor: 65 },
      { mes: 'Ago', valor: 88 },
    ],
    topProductos,
    productoDestacado,
    distribuidores,
    ventasRecientes: [
      { cliente: 'Ana Lopez', producto: 'Pastel de fresas', total: 480, estado: 'Completada' },
      { cliente: 'Carlos Ruiz', producto: 'Chocolate artesanal', total: 520, estado: 'Completada' },
      { cliente: 'Sofia Perez', producto: 'Vainilla y frutos', total: 460, estado: 'Pendiente' },
    ],
    inventarioBajo,
    produccion: [
      { hora: '09:00', tarea: 'Preparar mezcla de vainilla', estado: 'Completado' },
      { hora: '11:30', tarea: 'Hornear pasteles de chocolate', estado: 'En proceso' },
      { hora: '15:00', tarea: 'Decorar pedidos de la tarde', estado: 'Pendiente' },
    ],
    });
  } catch (error) {
    next(error);
  }
};
