CREATE TABLE IF NOT EXISTS distribuidores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE,
  contacto TEXT,
  telefono TEXT,
  email TEXT,
  direccion TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE,
  precio_venta NUMERIC NOT NULL DEFAULT 0,
  descripcion TEXT,
  activo INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS materiales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  presentacion TEXT,
  precio_compra NUMERIC NOT NULL DEFAULT 0,
  stock_actual NUMERIC NOT NULL DEFAULT 0,
  unidad_medida TEXT NOT NULL,
  fecha_vencimiento TEXT,
  distribuidor_id INTEGER,
  stock_minimo NUMERIC NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (distribuidor_id) REFERENCES distribuidores(id) ON UPDATE CASCADE ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_material_distribuidor ON materiales(distribuidor_id);

CREATE TABLE IF NOT EXISTS recetas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  producto_id INTEGER NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS receta_detalles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  receta_id INTEGER NOT NULL,
  material_id INTEGER NOT NULL,
  cantidad_necesaria NUMERIC NOT NULL,
  UNIQUE (receta_id, material_id),
  FOREIGN KEY (receta_id) REFERENCES recetas(id) ON UPDATE CASCADE ON DELETE CASCADE,
  FOREIGN KEY (material_id) REFERENCES materiales(id) ON UPDATE CASCADE ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS idx_detalle_receta_material ON receta_detalles(material_id);

CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ventas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total NUMERIC NOT NULL DEFAULT 0,
  metodo_pago TEXT NOT NULL CHECK (metodo_pago IN ('efectivo', 'tarjeta', 'transferencia')),
  usuario_email TEXT NOT NULL,
  comprador_tipo TEXT NOT NULL DEFAULT 'cliente' CHECK (comprador_tipo IN ('cliente', 'tienda')),
  comprador_nombre TEXT NOT NULL DEFAULT 'Sin nombre',
  comprador_telefono TEXT,
  comprador_email TEXT,
  notas TEXT
);
CREATE INDEX IF NOT EXISTS idx_venta_fecha ON ventas(fecha);
CREATE INDEX IF NOT EXISTS idx_venta_usuario_email ON ventas(usuario_email);

CREATE TABLE IF NOT EXISTS venta_detalles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  venta_id INTEGER NOT NULL,
  producto_id INTEGER NOT NULL,
  cantidad INTEGER NOT NULL,
  precio_unitario NUMERIC NOT NULL,
  subtotal NUMERIC NOT NULL,
  FOREIGN KEY (venta_id) REFERENCES ventas(id) ON UPDATE CASCADE ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON UPDATE CASCADE ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS idx_detalle_venta ON venta_detalles(venta_id);
CREATE INDEX IF NOT EXISTS idx_detalle_producto ON venta_detalles(producto_id);

CREATE TABLE IF NOT EXISTS app_metadata (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
