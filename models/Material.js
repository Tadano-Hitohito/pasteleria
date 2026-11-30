import { query } from '../Database/connection.js';

class Material {
  static async getAll() {
    return query(`
      SELECT m.id, m.nombre, m.presentacion, m.precio_compra,
             m.stock_actual, m.unidad_medida, m.fecha_vencimiento,
             m.stock_minimo, m.distribuidor_id,
             COALESCE(d.nombre, 'Sin distribuidor') AS distribuidor
      FROM materiales m
      LEFT JOIN distribuidores d ON d.id = m.distribuidor_id
      ORDER BY m.id ASC
    `);
  }

  static async getLowStock() {
    return query(`
      SELECT id, nombre, stock_actual, unidad_medida, stock_minimo,
             CASE
               WHEN stock_actual <= 0 THEN 'Agotado'
               WHEN stock_actual <= stock_minimo THEN 'Bajo'
               ELSE 'Disponible'
             END AS estado
      FROM materiales
      WHERE stock_actual <= stock_minimo
      ORDER BY stock_actual ASC, nombre ASC
    `);
  }

  static async getSummary() {
    const rows = await query(`
      SELECT COUNT(*) AS total,
             SUM(stock_actual <= stock_minimo) AS bajos,
             SUM(stock_actual <= 0) AS agotados
      FROM materiales
    `);
    return rows[0];
  }

  static async findById(id) {
    const rows = await query('SELECT * FROM materiales WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async getDistribuidores() {
    return query('SELECT id, nombre FROM distribuidores ORDER BY nombre ASC');
  }

  static async create({ nombre, presentacion, precioCompra, stockActual, unidadMedida, fechaVencimiento, distribuidorId, stockMinimo }) {
    const result = await query(`
      INSERT INTO materiales
        (nombre, presentacion, precio_compra, stock_actual, unidad_medida,
         fecha_vencimiento, distribuidor_id, stock_minimo)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [nombre, presentacion || null, precioCompra, stockActual, unidadMedida, fechaVencimiento || null, distribuidorId || null, stockMinimo]);
    return Material.findById(result.insertId);
  }

  static async update(id, data) {
    await query(`
      UPDATE materiales
      SET nombre = ?, presentacion = ?, precio_compra = ?, stock_actual = ?,
          unidad_medida = ?, fecha_vencimiento = ?, distribuidor_id = ?, stock_minimo = ?
      WHERE id = ?
    `, [data.nombre, data.presentacion || null, data.precioCompra, data.stockActual, data.unidadMedida, data.fechaVencimiento || null, data.distribuidorId || null, data.stockMinimo, id]);
    return Material.findById(id);
  }

  static async delete(id) {
    const result = await query('DELETE FROM materiales WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

export default Material;
