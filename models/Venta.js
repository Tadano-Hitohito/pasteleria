import { query, transaction } from '../Database/connection.js';

class Venta {
  static async getAll() {
    return query(`
            SELECT v.id, v.fecha, v.total, v.metodo_pago, v.usuario_email,
              v.comprador_tipo, v.comprador_nombre, v.comprador_telefono,
              v.comprador_email, v.notas, COUNT(vd.id) AS lineas,
              COALESCE(SUM(vd.cantidad), 0) AS unidades,
              GROUP_CONCAT(CONCAT(p.nombre, ' x', vd.cantidad) SEPARATOR ', ') AS productos
      FROM ventas v
      LEFT JOIN venta_detalles vd ON vd.venta_id = v.id
      LEFT JOIN productos p ON p.id = vd.producto_id
      GROUP BY v.id
      ORDER BY v.fecha DESC
    `);
  }

  static async getCatalogo() {
    return query('SELECT id, nombre, precio_venta FROM productos WHERE activo = 1 ORDER BY nombre');
  }

  static async create({ usuarioEmail, metodoPago, productoId, cantidad, compradorTipo, compradorNombre, compradorTelefono, compradorEmail, notas }) {
    return transaction(async (execute) => {
      const [producto] = await execute('SELECT id, precio_venta FROM productos WHERE id = ? AND activo = 1 FOR UPDATE', [productoId]);
      if (!producto) throw new Error('Producto no encontrado o inactivo.');
      const units = Number(cantidad);
      if (!Number.isInteger(units) || units < 1) throw new Error('La cantidad debe ser un numero entero mayor que cero.');
      const total = Number(producto.precio_venta) * units;
      const receta = await execute('SELECT d.material_id, d.cantidad_necesaria FROM recetas r INNER JOIN receta_detalles d ON d.receta_id = r.id WHERE r.producto_id = ?', [productoId]);
      if (receta.length === 0) throw new Error('El producto no tiene una receta configurada. No se registro la venta.');
      for (const item of receta) {
        const required = Number(item.cantidad_necesaria) * units;
        const [material] = await execute('SELECT stock_actual FROM materiales WHERE id = ? FOR UPDATE', [item.material_id]);
        if (!material || Number(material.stock_actual) < required) throw new Error('Stock insuficiente para completar la venta.');
      }
      const venta = await execute(`INSERT INTO ventas
        (total, metodo_pago, usuario_email, comprador_tipo, comprador_nombre,
         comprador_telefono, comprador_email, notas)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [total, metodoPago, usuarioEmail, compradorTipo, compradorNombre, compradorTelefono || null, compradorEmail || null, notas || null]);
      await execute('INSERT INTO venta_detalles (venta_id, producto_id, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)', [venta.insertId, productoId, units, producto.precio_venta, total]);
      for (const item of receta) {
        const required = Number(item.cantidad_necesaria) * units;
        const result = await execute('UPDATE materiales SET stock_actual = stock_actual - ? WHERE id = ? AND stock_actual >= ?', [required, item.material_id, required]);
        if (result.affectedRows !== 1) throw new Error('El stock cambio durante la venta. Intenta nuevamente.');
      }
      return venta.insertId;
    });
  }
}

export default Venta;
