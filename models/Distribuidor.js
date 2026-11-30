import { query } from '../Database/connection.js';

class Distribuidor {
  static async getAll() {
    return query('SELECT id, nombre, contacto, telefono, email, direccion FROM distribuidores ORDER BY nombre ASC');
  }

  static async getAllWithMaterials() {
    return query(`
      SELECT d.id, d.nombre, d.contacto, d.telefono, d.email, d.direccion,
             COUNT(m.id) AS materiales,
             COALESCE(GROUP_CONCAT(m.nombre ORDER BY m.nombre SEPARATOR ', '), 'Sin materiales') AS materiales_lista
      FROM distribuidores d
      LEFT JOIN materiales m ON m.distribuidor_id = d.id
      GROUP BY d.id, d.nombre, d.contacto, d.telefono, d.email, d.direccion
      ORDER BY d.nombre ASC
    `);
  }

  static async findById(id) {
    const rows = await query('SELECT * FROM distribuidores WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async create({ nombre, contacto, telefono, email, direccion }) {
    const result = await query(
      'INSERT INTO distribuidores (nombre, contacto, telefono, email, direccion) VALUES (?, ?, ?, ?, ?)',
      [nombre, contacto || null, telefono || null, email || null, direccion || null],
    );
    return Distribuidor.findById(result.insertId);
  }

  static async update(id, { nombre, contacto, telefono, email, direccion }) {
    await query(
      'UPDATE distribuidores SET nombre = ?, contacto = ?, telefono = ?, email = ?, direccion = ? WHERE id = ?',
      [nombre, contacto || null, telefono || null, email || null, direccion || null, id],
    );
    return Distribuidor.findById(id);
  }

  static async delete(id) {
    const [related] = await query('SELECT COUNT(*) AS total FROM materiales WHERE distribuidor_id = ?', [id]);
    if (Number(related.total) > 0) throw new Error('No se puede eliminar un proveedor con materiales asociados.');
    return query('DELETE FROM distribuidores WHERE id = ?', [id]);
  }

  static async getDashboard() {
    return query(`
      SELECT d.id, d.nombre, d.contacto, d.telefono, d.email,
             COUNT(m.id) AS materiales
      FROM distribuidores d
      LEFT JOIN materiales m ON m.distribuidor_id = d.id
      GROUP BY d.id, d.nombre, d.contacto, d.telefono, d.email
      ORDER BY d.nombre ASC
    `);
  }
}

export default Distribuidor;
