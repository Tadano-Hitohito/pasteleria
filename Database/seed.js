import 'dotenv/config';
import { initDB } from './init.js';
import { getDatabaseDriver, transaction } from './connection.js';

const materialesIniciales = [
  ['Fresa fresca', 8],
  ['Harina de trigo', 24],
  ['Chocolate semiamargo', 3],
  ['Crema para batir', 12],
];

const recetasIniciales = [
  {
    producto: 'Fresas y crema',
    nombre: 'Receta de fresas y crema',
    detalles: [['Fresa fresca', 0.5], ['Harina de trigo', 0.25], ['Crema para batir', 0.2]],
  },
  {
    producto: 'Chocolate artesanal',
    nombre: 'Receta de chocolate artesanal',
    detalles: [['Chocolate semiamargo', 0.6], ['Harina de trigo', 0.3], ['Crema para batir', 0.15]],
  },
  {
    producto: 'Vainilla y frutos',
    nombre: 'Receta de vainilla y frutos',
    detalles: [['Harina de trigo', 0.35], ['Fresa fresca', 0.25], ['Crema para batir', 0.15]],
  },
  {
    producto: 'Mini cupcakes',
    nombre: 'Receta de mini cupcakes',
    detalles: [['Harina de trigo', 0.4], ['Chocolate semiamargo', 0.2], ['Crema para batir', 0.1]],
  },
];

async function getId(execute, table, nombre) {
  const [rows] = await execute(`SELECT id FROM ${table} WHERE nombre = ? LIMIT 1`, [nombre]);
  if (!rows) throw new Error(`No se encontro ${table}: ${nombre}`);
  return rows.id;
}

async function seed() {
  await initDB();
  const upsertSql = getDatabaseDriver() === 'sqlite'
    ? `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
       VALUES (?, ?, ?)
       ON CONFLICT(receta_id, material_id)
       DO UPDATE SET cantidad_necesaria = excluded.cantidad_necesaria`
    : `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria)`;

  await transaction(async (execute) => {
    for (const [nombre, stock] of materialesIniciales) {
      await execute('UPDATE materiales SET stock_actual = ? WHERE nombre = ?', [stock, nombre]);
    }

    for (const recetaInicial of recetasIniciales) {
      const productoId = await getId(execute, 'productos', recetaInicial.producto);
      const [recetas] = await execute('SELECT id FROM recetas WHERE producto_id = ? LIMIT 1', [productoId]);
      let recetaId = recetas?.id;

      if (!recetaId) {
        const result = await execute(
          'INSERT INTO recetas (producto_id, nombre, descripcion) VALUES (?, ?, ?)',
          [productoId, recetaInicial.nombre, 'Receta inicial para pruebas de descuento de stock'],
        );
        recetaId = result.insertId;
      }

      for (const [material, cantidad] of recetaInicial.detalles) {
        const materialId = await getId(execute, 'materiales', material);
        await execute(upsertSql, [recetaId, materialId, cantidad]);
      }
    }
  });

  console.log('Seed completado. Las cuatro recetas quedaron listas para probar ventas.');
  console.log('Stock reiniciado: fresa 8 kg, harina 24 kg, crema 12 l.');
}

seed().catch((error) => {
  console.error('Error cargando datos de prueba:', error.message || error);
  process.exitCode = 1;
});
