import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tablas from './tablas.js';
import { executeScript, getDatabaseDriver, query, transaction } from './connection.js';

const databaseDirectory = path.dirname(fileURLToPath(import.meta.url));

async function initializeSqlite() {
  const schema = fs.readFileSync(path.join(databaseDirectory, 'schema.sqlite.sql'), 'utf8');
  const dumpPath = path.join(databaseDirectory, 'expressmvc.sql');
  const dump = fs.readFileSync(dumpPath, 'utf8');
  const statements = dump.match(/INSERT INTO [\s\S]*?;/gi) || [];

  if (!statements.length) {
    throw new Error(`El volcado SQL no contiene sentencias INSERT: ${dumpPath}`);
  }

  executeScript(schema);
  const [migration] = await query("SELECT value FROM app_metadata WHERE key = 'mysql_dump_imported'");
  if (migration) return;

  const tableCounts = await query(`
    SELECT
      (SELECT COUNT(*) FROM distribuidores) +
      (SELECT COUNT(*) FROM materiales) +
      (SELECT COUNT(*) FROM productos) +
      (SELECT COUNT(*) FROM recetas) +
      (SELECT COUNT(*) FROM receta_detalles) +
      (SELECT COUNT(*) FROM ventas) +
      (SELECT COUNT(*) FROM venta_detalles) AS total
  `);

  if (Number(tableCounts[0].total) > 0) {
    throw new Error('La base SQLite ya contiene datos, pero no registra la importación. No se sobrescribió nada; revisa la base antes de continuar.');
  }

  await transaction(async (execute) => {
    for (const statement of statements) {
      await execute(statement);
    }
    await execute(
      "INSERT INTO app_metadata (key, value) VALUES ('mysql_dump_imported', ?)",
      [new Date().toISOString()],
    );
  });
  console.log(`Database: ${statements.length} sentencias INSERT importadas desde expressmvc.sql.`);
}

export async function initDB() {
  try {
    if (getDatabaseDriver() === 'sqlite') {
      await initializeSqlite();
    } else {
      for (const sql of tablas) {
        await query(sql);
      }
    }
    console.log(`Database: tablas verificadas/creadas correctamente (${getDatabaseDriver()}).`);
  } catch (err) {
    console.error('Error inicializando la base de datos:', err);
    throw err;
  }
}

export default initDB;
