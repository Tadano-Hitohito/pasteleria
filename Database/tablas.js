// Sentencias SQL para crear/verificar tablas
const tablas = [
  `CREATE TABLE IF NOT EXISTS productos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(120) NOT NULL UNIQUE,
    precio_venta DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    descripcion TEXT,
    activo TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB;`,

  `INSERT IGNORE INTO productos (nombre, precio_venta, descripcion, activo) VALUES
    ('Fresas y crema', 480.00, 'Pastel artesanal con fresas frescas y crema.', 1),
    ('Chocolate artesanal', 520.00, 'Pastel de chocolate con cobertura cremosa.', 1),
    ('Vainilla y frutos', 460.00, 'Pastel de vainilla con frutos de temporada.', 1),
    ('Mini cupcakes', 210.00, 'Caja de seis mini cupcakes decorados.', 1);`,

  `CREATE TABLE IF NOT EXISTS distribuidores (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(120) NOT NULL UNIQUE,
    contacto VARCHAR(120),
    telefono VARCHAR(30),
    email VARCHAR(150),
    direccion VARCHAR(255),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS materiales (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(120) NOT NULL,
    presentacion VARCHAR(100),
    precio_compra DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    stock_actual DECIMAL(10, 3) NOT NULL DEFAULT 0.000,
    unidad_medida VARCHAR(30) NOT NULL,
    fecha_vencimiento DATE NULL,
    distribuidor_id INT NULL,
    stock_minimo DECIMAL(10, 3) NOT NULL DEFAULT 0.000,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_material_distribuidor
      FOREIGN KEY (distribuidor_id) REFERENCES distribuidores(id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_material_distribuidor (distribuidor_id)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS recetas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    producto_id INT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    CONSTRAINT fk_receta_producto
      FOREIGN KEY (producto_id) REFERENCES productos(id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    UNIQUE KEY uq_receta_producto (producto_id)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS receta_detalles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    receta_id INT NOT NULL,
    material_id INT NOT NULL,
    cantidad_necesaria DECIMAL(10, 3) NOT NULL,
    CONSTRAINT fk_detalle_receta
      FOREIGN KEY (receta_id) REFERENCES recetas(id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_detalle_receta_material
      FOREIGN KEY (material_id) REFERENCES materiales(id)
      ON UPDATE CASCADE ON DELETE RESTRICT,
    UNIQUE KEY uq_receta_detalle_material (receta_id, material_id),
    INDEX idx_detalle_receta_material (material_id)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS ventas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    metodo_pago ENUM('efectivo', 'tarjeta', 'transferencia') NOT NULL,
    usuario_email VARCHAR(150) NOT NULL,
    comprador_tipo ENUM('cliente', 'tienda') NOT NULL DEFAULT 'cliente',
    comprador_nombre VARCHAR(150) NOT NULL,
    comprador_telefono VARCHAR(30),
    comprador_email VARCHAR(150),
    notas TEXT,
    INDEX idx_venta_fecha (fecha),
    INDEX idx_venta_usuario_email (usuario_email)
  ) ENGINE=InnoDB;`,

  `CREATE TABLE IF NOT EXISTS venta_detalles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    venta_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_detalle_venta
      FOREIGN KEY (venta_id) REFERENCES ventas(id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_detalle_producto
      FOREIGN KEY (producto_id) REFERENCES productos(id)
      ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_detalle_venta (venta_id),
    INDEX idx_detalle_producto (producto_id)
  ) ENGINE=InnoDB;`,

  `INSERT IGNORE INTO distribuidores (nombre, contacto, telefono, email, direccion) VALUES
    ('Frutas La Huerta', 'Mariana Soto', '555-0101', 'ventas@lahuerta.test', 'Central de Abastos, local 14'),
    ('Abarrotes Dulce', 'Raul Gomez', '555-0102', 'pedidos@abarotesdulce.test', 'Av. Reforma 120'),
    ('Cacao Selecto', 'Lucia Mendez', '555-0103', 'hola@cacaoselecto.test', 'Calle Cacao 8'),
    ('Lacteos del Valle', 'Jorge Neri', '555-0104', 'ventas@lacteosvalle.test', 'Mercado del Valle, local 3');`,

  `INSERT INTO materiales (nombre, presentacion, precio_compra, stock_actual, unidad_medida, fecha_vencimiento, distribuidor_id, stock_minimo)
   SELECT 'Fresa fresca', 'Caja de 1 kg', 95.00, 8.000, 'kg', '2026-08-22', id, 3.000 FROM distribuidores WHERE nombre = 'Frutas La Huerta'
   AND NOT EXISTS (SELECT 1 FROM materiales WHERE nombre = 'Fresa fresca');`,

  `INSERT INTO materiales (nombre, presentacion, precio_compra, stock_actual, unidad_medida, fecha_vencimiento, distribuidor_id, stock_minimo)
   SELECT 'Harina de trigo', 'Saco de 1 kg', 28.00, 24.000, 'kg', '2027-01-10', id, 8.000 FROM distribuidores WHERE nombre = 'Abarrotes Dulce'
   AND NOT EXISTS (SELECT 1 FROM materiales WHERE nombre = 'Harina de trigo');`,

  `INSERT INTO materiales (nombre, presentacion, precio_compra, stock_actual, unidad_medida, fecha_vencimiento, distribuidor_id, stock_minimo)
   SELECT 'Chocolate semiamargo', 'Bolsa de 1 kg', 180.00, 3.000, 'kg', '2026-12-18', id, 5.000 FROM distribuidores WHERE nombre = 'Cacao Selecto'
   AND NOT EXISTS (SELECT 1 FROM materiales WHERE nombre = 'Chocolate semiamargo');`,

  `INSERT INTO materiales (nombre, presentacion, precio_compra, stock_actual, unidad_medida, fecha_vencimiento, distribuidor_id, stock_minimo)
   SELECT 'Crema para batir', 'Envase de 1 l', 92.00, 12.000, 'l', '2026-08-28', id, 4.000 FROM distribuidores WHERE nombre = 'Lacteos del Valle'
   AND NOT EXISTS (SELECT 1 FROM materiales WHERE nombre = 'Crema para batir');`,

  `INSERT IGNORE INTO recetas (producto_id, nombre, descripcion)
   SELECT id, 'Receta de fresas y crema', 'Receta inicial para pruebas de descuento de stock'
   FROM productos WHERE nombre = 'Fresas y crema';`,

  `INSERT IGNORE INTO recetas (producto_id, nombre, descripcion)
   SELECT id, 'Receta de chocolate artesanal', 'Receta inicial para pruebas de descuento de stock'
   FROM productos WHERE nombre = 'Chocolate artesanal';`,

  `INSERT IGNORE INTO recetas (producto_id, nombre, descripcion)
   SELECT id, 'Receta de vainilla y frutos', 'Receta inicial para pruebas de descuento de stock'
   FROM productos WHERE nombre = 'Vainilla y frutos';`,

  `INSERT IGNORE INTO recetas (producto_id, nombre, descripcion)
   SELECT id, 'Receta de mini cupcakes', 'Receta inicial para pruebas de descuento de stock'
   FROM productos WHERE nombre = 'Mini cupcakes';`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.500 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Fresa fresca' WHERE p.nombre = 'Fresas y crema'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.250 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Harina de trigo' WHERE p.nombre = 'Fresas y crema'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.200 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Crema para batir' WHERE p.nombre = 'Fresas y crema'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.600 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Chocolate semiamargo' WHERE p.nombre = 'Chocolate artesanal'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.300 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Harina de trigo' WHERE p.nombre = 'Chocolate artesanal'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.150 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Crema para batir' WHERE p.nombre = 'Chocolate artesanal'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.350 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Harina de trigo' WHERE p.nombre = 'Vainilla y frutos'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.250 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Fresa fresca' WHERE p.nombre = 'Vainilla y frutos'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.150 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Crema para batir' WHERE p.nombre = 'Vainilla y frutos'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.400 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Harina de trigo' WHERE p.nombre = 'Mini cupcakes'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.200 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Chocolate semiamargo' WHERE p.nombre = 'Mini cupcakes'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  `INSERT INTO receta_detalles (receta_id, material_id, cantidad_necesaria)
   SELECT r.id, m.id, 0.100 FROM recetas r JOIN productos p ON p.id = r.producto_id
   JOIN materiales m ON m.nombre = 'Crema para batir' WHERE p.nombre = 'Mini cupcakes'
   ON DUPLICATE KEY UPDATE cantidad_necesaria = VALUES(cantidad_necesaria);`,

  
];

export default tablas;
