import { getDatabaseDriver, query } from '../Database/connection.js';

export async function loadAssistantContext() {
  if (process.env.DB_ENABLED === 'false') {
    return {
      database: { enabled: false },
      products: [],
      materials: [],
      recipes: [],
      sales: { transactions: 0, revenue: 0, topProducts: [] },
    };
  }

  const [products, materials, recipes, salesSummary, topProducts] = await Promise.all([
    query(`
      SELECT nombre, precio_venta, descripcion
      FROM productos
      WHERE activo = 1
      ORDER BY nombre
      LIMIT 40
    `),
    query(`
      SELECT nombre, stock_actual, unidad_medida, stock_minimo, fecha_vencimiento
      FROM materiales
      ORDER BY nombre
      LIMIT 60
    `),
    query(`
      SELECT p.nombre AS producto, r.nombre AS receta, d.cantidad_necesaria,
             m.nombre AS material, m.unidad_medida
      FROM recetas r
      INNER JOIN productos p ON p.id = r.producto_id
      LEFT JOIN receta_detalles d ON d.receta_id = r.id
      LEFT JOIN materiales m ON m.id = d.material_id
      ORDER BY p.nombre, m.nombre
      LIMIT 200
    `),
    query('SELECT COUNT(*) AS transactions, COALESCE(SUM(total), 0) AS revenue FROM ventas'),
    query(`
      SELECT p.nombre, SUM(vd.cantidad) AS units
      FROM venta_detalles vd
      INNER JOIN productos p ON p.id = vd.producto_id
      GROUP BY p.id, p.nombre
      ORDER BY units DESC, p.nombre
      LIMIT 10
    `),
  ]);

  return {
    database: { enabled: true, driver: getDatabaseDriver() },
    products: products.map((product) => ({
      name: product.nombre,
      price: Number(product.precio_venta),
      description: product.descripcion || '',
    })),
    materials: materials.map((material) => ({
      name: material.nombre,
      stock: Number(material.stock_actual),
      unit: material.unidad_medida,
      minimumStock: Number(material.stock_minimo),
      lowStock: Number(material.stock_actual) <= Number(material.stock_minimo),
      expirationDate: material.fecha_vencimiento || null,
    })),
    recipes: recipes.map((recipe) => ({
      product: recipe.producto,
      name: recipe.receta,
      ingredient: recipe.material || null,
      quantity: recipe.cantidad_necesaria === null ? null : Number(recipe.cantidad_necesaria),
      unit: recipe.unidad_medida || null,
    })),
    sales: {
      transactions: Number(salesSummary[0]?.transactions || 0),
      revenue: Number(salesSummary[0]?.revenue || 0),
      topProducts: topProducts.map((product) => ({
        name: product.nombre,
        units: Number(product.units),
      })),
    },
  };
}
