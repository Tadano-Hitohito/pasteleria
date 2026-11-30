import 'dotenv/config';
import mysql from 'mysql2/promise';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const driver = process.env.DB_DRIVER || 'mysql';
let mysqlPool;
let sqliteDb;

if (driver === 'sqlite') {
  const filename = path.resolve(process.env.DB_FILE || './Database/expressmvc.sqlite');
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  sqliteDb = new DatabaseSync(filename);
  sqliteDb.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
} else if (driver === 'mysql') {
  mysqlPool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
} else {
  throw new Error(`DB_DRIVER no compatible: ${driver}. Usa "sqlite" o "mysql".`);
}

function sqliteCompatibleSql(sql) {
  return sql
    .replace(/GROUP_CONCAT\(m\.nombre ORDER BY m\.nombre SEPARATOR ', '\)/g, "GROUP_CONCAT(m.nombre, ', ' ORDER BY m.nombre)")
    .replace(/GROUP_CONCAT\(CONCAT\(p\.nombre, ' x', vd\.cantidad\) SEPARATOR ', '\)/g, "GROUP_CONCAT(p.nombre || ' x' || vd.cantidad, ', ')")
    .replace(/\s+FOR UPDATE\b/gi, '');
}

async function execute(connection, sql, params = []) {
  if (sqliteDb) {
    const statement = connection.prepare(sqliteCompatibleSql(sql));
    if (/^\s*(SELECT|WITH|PRAGMA|EXPLAIN)\b/i.test(sql)) {
      return statement.all(...params);
    }

    const result = statement.run(...params);
    return {
      insertId: Number(result.lastInsertRowid),
      affectedRows: result.changes,
      changes: result.changes,
    };
  }

  const [result] = await connection.query(sql, params);
  return result;
}

export async function query(sql, params = []) {
  return execute(sqliteDb || mysqlPool, sql, params);
}

export async function transaction(callback) {
  if (sqliteDb) {
    sqliteDb.exec('BEGIN IMMEDIATE');
    try {
      const result = await callback((sql, params = []) => execute(sqliteDb, sql, params));
      sqliteDb.exec('COMMIT');
      return result;
    } catch (error) {
      sqliteDb.exec('ROLLBACK');
      throw error;
    }
  }

  const connection = await mysqlPool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback((sql, params = []) => execute(connection, sql, params));
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function testConnection() {
  await query('SELECT 1');
  return true;
}

export function executeScript(sql) {
  if (!sqliteDb) throw new Error('executeScript solo está disponible con DB_DRIVER=sqlite.');
  sqliteDb.exec(sql);
}

export async function closeDatabase() {
  if (sqliteDb) sqliteDb.close();
  if (mysqlPool) await mysqlPool.end();
}

export function getDatabaseDriver() {
  return driver;
}

export default sqliteDb || mysqlPool;
