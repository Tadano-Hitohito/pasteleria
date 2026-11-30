import { query, transaction } from '../Database/connection.js';

export class RecetaValidationError extends Error {}
export class RecetaConflictError extends Error {}

function normalizeDetails(materialIds, cantidades) {
  const materials = Array.isArray(materialIds) ? materialIds : [materialIds];
  const quantities = Array.isArray(cantidades) ? cantidades : [cantidades];

  if (!materials.length || materials.length !== quantities.length) {
    throw new RecetaValidationError('Agrega al menos un ingrediente con su cantidad.');
  }

  const seenMaterials = new Set();
  return materials.map((value, index) => {
    const materialId = Number(value);
    const cantidad = Number(quantities[index]);

    if (!Number.isInteger(materialId) || materialId < 1) {
      throw new RecetaValidationError('Hay un ingrediente inválido.');
    }
    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      throw new RecetaValidationError('La cantidad de cada ingrediente debe ser mayor que cero.');
    }
    if (seenMaterials.has(materialId)) {
      throw new RecetaValidationError('No puedes agregar el mismo ingrediente dos veces en una receta.');
    }

    seenMaterials.add(materialId);
    return { materialId, cantidad };
  });
}

function validateHeader(nombre) {
  const recipeName = String(nombre || '').trim();
  if (!recipeName) {
    throw new RecetaValidationError('Escribe el nombre de la receta.');
  }
  return recipeName;
}

async function insertDetails(execute, recetaId, details) {
  for (const detail of details) {
    const [material] = await execute('SELECT id FROM materiales WHERE id = ?', [detail.materialId]);
    if (!material) {
      throw new RecetaValidationError('Uno de los ingredientes seleccionados ya no existe.');
    }
    await execute(
      'INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria) VALUES (?, ?, ?)',
      [recetaId, detail.materialId, detail.cantidad],
    );
  }
}

class Receta {
  static async getAll() {
    return query(`
      SELECT r.id AS receta_id, r.producto_id, r.nombre AS receta,
             r.descripcion, d.id AS detalle_id, d.material_id,
             d.cantidad_necesaria, p.nombre AS producto,
             m.nombre AS material, m.unidad_medida
      FROM recetas r
      INNER JOIN productos p ON p.id = r.producto_id
      LEFT JOIN receta_detalles d ON d.receta_id = r.id
      LEFT JOIN materiales m ON m.id = d.material_id
      ORDER BY p.nombre, m.nombre
    `);
  }

  static async getCatalogos({ productoId = null, onlyWithoutRecipe = false } = {}) {
    const productFilter = onlyWithoutRecipe
      ? 'AND NOT EXISTS (SELECT 1 FROM recetas r WHERE r.producto_id = p.id)'
      : 'AND (? IS NULL OR p.id = ? OR NOT EXISTS (SELECT 1 FROM recetas r WHERE r.producto_id = p.id))';
    const productParams = onlyWithoutRecipe ? [] : [productoId, productoId];
    const [productos, materiales] = await Promise.all([
      query(
        `SELECT p.id, p.nombre, p.descripcion
         FROM productos p
         WHERE p.activo = 1 ${productFilter}
         ORDER BY p.nombre`,
        productParams,
      ),
      query('SELECT id, nombre, unidad_medida FROM materiales ORDER BY nombre'),
    ]);
    return { productos, materiales };
  }

  static async getById(id) {
    return query(`
      SELECT r.id AS receta_id, r.producto_id, r.nombre AS receta,
             r.descripcion, d.id AS detalle_id, d.material_id,
             d.cantidad_necesaria, p.nombre AS producto,
             m.nombre AS material, m.unidad_medida
      FROM recetas r
      INNER JOIN productos p ON p.id = r.producto_id
      LEFT JOIN receta_detalles d ON d.receta_id = r.id
      LEFT JOIN materiales m ON m.id = d.material_id
      WHERE r.id = ?
      ORDER BY m.nombre
    `, [id]);
  }

  static async create({ productoId, nombre, descripcion, materialIds, cantidades }) {
    const productId = Number(productoId);
    const recipeName = validateHeader(nombre);
    const details = normalizeDetails(materialIds, cantidades);

    if (!Number.isInteger(productId) || productId < 1) {
      throw new RecetaValidationError('Selecciona un producto válido.');
    }

    return transaction(async (execute) => {
      const [producto] = await execute(
        'SELECT id FROM productos WHERE id = ? AND activo = 1 FOR UPDATE',
        [productId],
      );
      if (!producto) {
        throw new RecetaValidationError('El producto no existe o está inactivo.');
      }

      const [existing] = await execute(
        'SELECT id FROM recetas WHERE producto_id = ? FOR UPDATE',
        [productId],
      );
      if (existing) {
        throw new RecetaConflictError('Este producto ya tiene una receta. Ábrela para editarla.');
      }

      const result = await execute(
        'INSERT INTO recetas (producto_id, nombre, descripcion) VALUES (?, ?, ?)',
        [productId, recipeName, descripcion || null],
      );
      await insertDetails(execute, result.insertId, details);
      return result.insertId;
    });
  }

  static async update(id, { nombre, descripcion, materialIds, cantidades }) {
    const recipeName = validateHeader(nombre);
    const details = normalizeDetails(materialIds, cantidades);

    return transaction(async (execute) => {
      const [recipe] = await execute('SELECT id FROM recetas WHERE id = ? FOR UPDATE', [id]);
      if (!recipe) {
        throw new RecetaValidationError('La receta ya no existe.');
      }

      await insertDetailsValidation(execute, details);
      await execute(
        'UPDATE recetas SET nombre = ?, descripcion = ? WHERE id = ?',
        [recipeName, descripcion || null, id],
      );
      await execute('DELETE FROM receta_detalles WHERE receta_id = ?', [id]);
      await insertDetails(execute, id, details);
      return Number(id);
    });
  }

  static async delete(id) {
    return query('DELETE FROM receta_detalles WHERE id = ?', [id]);
  }
}

async function insertDetailsValidation(execute, details) {
  for (const detail of details) {
    const [material] = await execute('SELECT id FROM materiales WHERE id = ?', [detail.materialId]);
    if (!material) {
      throw new RecetaValidationError('Uno de los ingredientes seleccionados ya no existe.');
    }
  }
}

export default Receta;
