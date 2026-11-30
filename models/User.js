// MODELO: User — usa la base de datos MySQL para las operaciones
import { query } from '../Database/connection.js';

class User {
  /** Devuelve todos los usuarios */
  static async getAll() {
    const rows = await query('SELECT * FROM usuarios ORDER BY id ASC');
    return rows;
  }

  /** Busca un usuario por id */
  static async findById(id) {
    const rows = await query('SELECT * FROM usuarios WHERE id = ?', [id]);
    return rows[0] || null;
  }

  /** Crea un nuevo usuario, recibe { name, email } */
  static async create({ name, email }) {
    const result = await query('INSERT INTO usuarios (name, email) VALUES (?, ?)', [name, email]);
    const insertId = result.insertId;
    return await User.findById(insertId);
  }

  /** Actualiza un usuario por id con los campos dados */
  static async update(id, { name, email }) {
    await query('UPDATE usuarios SET name = ?, email = ? WHERE id = ?', [name, email, id]);
    return await User.findById(id);
  }

  /** Elimina un usuario por id */
  static async delete(id) {
    const user = await User.findById(id);
    if (!user) return null;
    await query('DELETE FROM usuarios WHERE id = ?', [id]);
    return user;
  }
}

export default User;
