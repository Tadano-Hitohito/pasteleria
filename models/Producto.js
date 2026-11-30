import { query } from '../Database/connection.js';

class Producto {
  static async create({ nombre, precioVenta, descripcion }) {
    const result = await query(
      'INSERT INTO productos (nombre, precio_venta, descripcion) VALUES (?, ?, ?)',
      [nombre, precioVenta, descripcion || null],
    );
    return Producto.findById(result.insertId);
  }

  static async getAll() {
    return query(
      'SELECT id, nombre, precio_venta, descripcion, activo FROM productos WHERE activo = 1 ORDER BY id ASC',
    );
  }
  static async getAllAdmin() {
    return query(
      'SELECT id, nombre, precio_venta, descripcion, activo FROM productos ORDER BY id ASC',
    );
  }

  static async findById(id) {
    const rows = await query(
      'SELECT id, nombre, precio_venta, descripcion, activo FROM productos WHERE id = ?',
      [id],
    );
    return rows[0] || null;
  }

  static async update(id, { nombre, precioVenta, descripcion }) {
    await query(
      'UPDATE productos SET nombre = ?, precio_venta = ?, descripcion = ? WHERE id = ?',
      [nombre, precioVenta, descripcion || null, id],
    );
    return Producto.findById(id);
  }

  static async deactivate(id) {
    await query('UPDATE productos SET activo = 0 WHERE id = ?', [id]);
  }

  static async activate(id) {
    await query('UPDATE productos SET activo = 1 WHERE id = ?', [id]);
  }

  static async deletePermanently(id) {
    const result = await query('DELETE FROM productos WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

export default Producto;
