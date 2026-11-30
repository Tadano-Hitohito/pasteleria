import { query } from '../Database/connection.js';
import Reporte from '../models/Reporte.js';

const reporte = {
  productoEstrella: 'Fresas y crema',
  unidadesVendidas: 42,
  ingresos: 20160,
  ventasPorMes: [
    { mes: 'Mayo', ventas: 28 },
    { mes: 'Junio', ventas: 35 },
    { mes: 'Julio', ventas: 48 },
    { mes: 'Agosto', ventas: 42 },
  ],
  productos: [
    { nombre: 'Fresas y crema', unidades: 42, porcentaje: 82 },
    { nombre: 'Chocolate artesanal', unidades: 31, porcentaje: 64 },
    { nombre: 'Vainilla y frutos', unidades: 24, porcentaje: 49 },
  ],
};

export const showReportes = async (req, res, next) => {
  try {
    if (process.env.DB_ENABLED === 'true') {
      const [estrella] = await query(`SELECT p.nombre, SUM(vd.cantidad) AS unidades FROM venta_detalles vd INNER JOIN productos p ON p.id = vd.producto_id GROUP BY p.id, p.nombre ORDER BY unidades DESC LIMIT 1`);
      const [total] = await query('SELECT COALESCE(SUM(total), 0) AS ingresos FROM ventas');
      const [productos, ventasPorMes] = await Promise.all([
        Reporte.getProductosMasVendidos(),
        Reporte.getVentasPorMes(6),
      ]);
      const max = Math.max(...productos.map((item) => Number(item.unidades)), 1);
      const dynamicReport = {
        ...reporte,
        productoEstrella: estrella?.nombre || 'Sin ventas todavía',
        unidadesVendidas: Number(estrella?.unidades || 0),
        ingresos: Number(total.ingresos),
        ventasPorMes,
        productos: productos.map((item) => ({ nombre: item.nombre, unidades: Number(item.unidades), porcentaje: Math.round((Number(item.unidades) / max) * 100) })),
      };
      return res.render('reportes/index', { title: 'Reportes', reporte: dynamicReport });
    }
    return res.render('reportes/index', { title: 'Reportes', reporte });
  } catch (error) {
    return next(error);
  }
};
