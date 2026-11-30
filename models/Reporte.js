import { getDatabaseDriver, query } from '../Database/connection.js';

class Reporte {
  static async getVentasPorMes(months = 6) {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const formatDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
    const periodExpression = getDatabaseDriver() === 'sqlite'
      ? "strftime('%Y-%m', fecha)"
      : "DATE_FORMAT(fecha, '%Y-%m')";
    const rows = await query(`
      SELECT ${periodExpression} AS periodo, COUNT(*) AS ventas
      FROM ventas
      WHERE fecha >= ? AND fecha < ?
      GROUP BY periodo
      ORDER BY periodo
    `, [formatDate(start), formatDate(end)]);
    const salesByMonth = new Map(rows.map((row) => [row.periodo, Number(row.ventas)]));

    return Array.from({ length: months }, (_, index) => {
      const month = new Date(start.getFullYear(), start.getMonth() + index, 1);
      const period = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
      const label = new Intl.DateTimeFormat('es', { month: 'short' })
        .format(month)
        .replace('.', '');
      return {
        mes: `${label.charAt(0).toUpperCase()}${label.slice(1)}`,
        ventas: salesByMonth.get(period) || 0,
      };
    });
  }

  static async getProductosMasVendidos(limit = 5) {
    return query(`
      SELECT p.id, p.nombre, COALESCE(SUM(vd.cantidad), 0) AS unidades
      FROM productos p
      LEFT JOIN venta_detalles vd ON vd.producto_id = p.id
      GROUP BY p.id, p.nombre
      ORDER BY unidades DESC, p.nombre ASC
      LIMIT ?
    `, [limit]);
  }
}

export default Reporte;
