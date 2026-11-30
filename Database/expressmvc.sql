-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 23-11-2026 a las 00:51:40
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `expressmvc`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `distribuidores`
--

CREATE TABLE `distribuidores` (
  `id` int(11) NOT NULL,
  `nombre` varchar(120) NOT NULL,
  `contacto` varchar(120) DEFAULT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `distribuidores`
--

INSERT INTO `distribuidores` (`id`, `nombre`, `contacto`, `telefono`, `email`, `direccion`, `created_at`) VALUES
(1, 'Frutas La Huerta', 'Mariana Soto', '555-0101', 'ventas@lahuerta.test', 'Central de Abastos, local 14', '2026-08-19 12:00:30'),
(2, 'Abarrotes Dulce', 'Raul Gomez', '555-0102', 'pedidos@abarotesdulce.test', 'Av. Reforma 120', '2026-08-19 12:00:30'),
(3, 'Cacao Selecto', 'Lucia Mendez', '555-0103', 'hola@cacaoselecto.test', 'Calle Cacao 8', '2026-08-19 12:00:30'),
(4, 'Lacteos del Valle', 'Jorge Neri', '555-0104', 'ventas@lacteosvalle.test', 'Mercado del Valle, local 3', '2026-08-19 12:00:30');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `materiales`
--

CREATE TABLE `materiales` (
  `id` int(11) NOT NULL,
  `nombre` varchar(120) NOT NULL,
  `presentacion` varchar(100) DEFAULT NULL,
  `precio_compra` decimal(10,2) NOT NULL DEFAULT 0.00,
  `stock_actual` decimal(10,3) NOT NULL DEFAULT 0.000,
  `unidad_medida` varchar(30) NOT NULL,
  `fecha_vencimiento` date DEFAULT NULL,
  `distribuidor_id` int(11) DEFAULT NULL,
  `stock_minimo` decimal(10,3) NOT NULL DEFAULT 0.000,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `materiales`
--

INSERT INTO `materiales` (`id`, `nombre`, `presentacion`, `precio_compra`, `stock_actual`, `unidad_medida`, `fecha_vencimiento`, `distribuidor_id`, `stock_minimo`, `created_at`) VALUES
(1, 'Fresa fresca', 'Caja de 1 kg', 95.00, 6.000, 'kg', '2026-08-22', 1, 3.000, '2026-08-19 12:00:30'),
(2, 'Harina de trigo', 'Saco de 1 kg', 28.00, 23.000, 'kg', '2027-01-10', 2, 8.000, '2026-08-19 12:00:30'),
(3, 'Chocolate semiamargo', 'Bolsa de 1 kg', 180.00, 3.000, 'kg', '2026-12-18', 3, 5.000, '2026-08-19 12:00:30'),
(4, 'Crema para batir', 'Envase de 1 l', 92.00, 11.200, 'l', '2026-08-28', 4, 4.000, '2026-08-19 12:00:30');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id` int(11) NOT NULL,
  `nombre` varchar(120) NOT NULL,
  `precio_venta` decimal(10,2) NOT NULL DEFAULT 0.00,
  `descripcion` text DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id`, `nombre`, `precio_venta`, `descripcion`, `activo`, `created_at`, `updated_at`) VALUES
(1, 'Fresas y crema', 480.00, 'Pastel artesanal con fresas frescas y crema.', 1, '2026-08-19 10:07:00', '2026-08-19 12:42:44'),
(2, 'Chocolate artesanal', 520.00, 'Pastel de chocolate con cobertura cremosa.', 1, '2026-08-19 10:07:00', '2026-08-19 10:07:00'),
(3, 'Vainilla y frutos', 460.00, 'Pastel de vainilla con frutos de temporada.', 1, '2026-08-19 10:07:00', '2026-08-19 10:07:00'),
(4, 'Mini cupcakes', 210.00, 'Caja de seis mini cupcakes decorados.', 1, '2026-08-19 10:07:00', '2026-08-19 10:07:00'),
(62, 'torta', 1.00, '1\r\n', 1, '2026-08-19 12:34:35', '2026-08-19 12:34:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `recetas`
--

CREATE TABLE `recetas` (
  `id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `descripcion` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `recetas`
--

INSERT INTO `recetas` (`id`, `producto_id`, `nombre`, `descripcion`) VALUES
(1, 62, 'pastel gratis', 'pastel sencillo we'),
(2, 1, 'Receta de fresas y crema', 'Receta inicial para pruebas de descuento de stock'),
(3, 2, 'Receta de chocolate artesanal', 'Receta inicial para pruebas de descuento de stock'),
(4, 3, 'Receta de vainilla y frutos', 'Receta inicial para pruebas de descuento de stock'),
(5, 4, 'Receta de mini cupcakes', 'Receta inicial para pruebas de descuento de stock');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `receta_detalles`
--

CREATE TABLE `receta_detalles` (
  `id` int(11) NOT NULL,
  `receta_id` int(11) NOT NULL,
  `material_id` int(11) NOT NULL,
  `cantidad_necesaria` decimal(10,3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `receta_detalles`
--

INSERT INTO `receta_detalles` (`id`, `receta_id`, `material_id`, `cantidad_necesaria`) VALUES
(1, 1, 3, 1.000),
(2, 2, 1, 0.500),
(3, 2, 2, 0.250),
(4, 2, 4, 0.200),
(5, 3, 3, 0.600),
(6, 3, 2, 0.300),
(7, 3, 4, 0.150),
(8, 4, 2, 0.350),
(9, 4, 1, 0.250),
(10, 4, 4, 0.150),
(11, 5, 2, 0.400),
(12, 5, 3, 0.200),
(13, 5, 4, 0.100);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ventas`
--

CREATE TABLE `ventas` (
  `id` int(11) NOT NULL,
  `fecha` datetime NOT NULL DEFAULT current_timestamp(),
  `total` decimal(10,2) NOT NULL DEFAULT 0.00,
  `metodo_pago` enum('efectivo','tarjeta','transferencia') NOT NULL,
  `usuario_email` varchar(150) NOT NULL,
  `comprador_tipo` enum('cliente','tienda') NOT NULL DEFAULT 'cliente',
  `comprador_nombre` varchar(150) NOT NULL DEFAULT 'Sin nombre',
  `comprador_telefono` varchar(30) DEFAULT NULL,
  `comprador_email` varchar(150) DEFAULT NULL,
  `notas` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `ventas`
--

INSERT INTO `ventas` (`id`, `fecha`, `total`, `metodo_pago`, `usuario_email`, `comprador_tipo`, `comprador_nombre`, `comprador_telefono`, `comprador_email`, `notas`) VALUES
(1, '2026-08-19 12:17:24', 520.00, 'transferencia', 'admin@pastel.com', 'cliente', 'Sin nombre', NULL, NULL, NULL),
(2, '2026-08-19 12:54:29', 480.00, 'tarjeta', 'admin@gmail.com', 'tienda', 'aaaaa', '11111111111111111111111111', 'requenamoisssses017@gmail.com', 'AAA'),
(3, '2026-08-19 12:55:28', 480.00, 'tarjeta', 'admin@gmail.com', 'cliente', 'AAAAAAAAAAAAAAAAAAAAAAAAAA', '1111111111111111111111112', 'requenamoises017@gmail.com', 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAA'),
(4, '2026-08-19 12:59:13', 1440.00, 'tarjeta', 'admin@gmail.com', 'tienda', 'ama', '222222222222222222222222222222', '017@gmail.com', NULL),
(5, '2026-08-19 13:01:02', 480.00, 'efectivo', 'prueba@sistema.local', 'cliente', 'Prueba stock', NULL, NULL, 'Verificacion');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `venta_detalles`
--

CREATE TABLE `venta_detalles` (
  `id` int(11) NOT NULL,
  `venta_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `precio_unitario` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `venta_detalles`
--

INSERT INTO `venta_detalles` (`id`, `venta_id`, `producto_id`, `cantidad`, `precio_unitario`, `subtotal`) VALUES
(1, 1, 2, 1, 520.00, 520.00),
(2, 2, 1, 1, 480.00, 480.00),
(3, 3, 1, 1, 480.00, 480.00),
(4, 4, 1, 3, 480.00, 1440.00),
(5, 5, 1, 1, 480.00, 480.00);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `distribuidores`
--
ALTER TABLE `distribuidores`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_distribuidor_nombre` (`nombre`);

--
-- Indices de la tabla `materiales`
--
ALTER TABLE `materiales`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_material_distribuidor` (`distribuidor_id`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indices de la tabla `recetas`
--
ALTER TABLE `recetas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_receta_producto` (`producto_id`);

--
-- Indices de la tabla `receta_detalles`
--
ALTER TABLE `receta_detalles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_receta_detalle_material` (`receta_id`,`material_id`),
  ADD KEY `idx_detalle_receta_material` (`material_id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indices de la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_venta_fecha` (`fecha`),
  ADD KEY `idx_venta_usuario_email` (`usuario_email`);

--
-- Indices de la tabla `venta_detalles`
--
ALTER TABLE `venta_detalles`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_detalle_venta` (`venta_id`),
  ADD KEY `idx_detalle_producto` (`producto_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `distribuidores`
--
ALTER TABLE `distribuidores`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=97;

--
-- AUTO_INCREMENT de la tabla `materiales`
--
ALTER TABLE `materiales`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=127;

--
-- AUTO_INCREMENT de la tabla `recetas`
--
ALTER TABLE `recetas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=70;

--
-- AUTO_INCREMENT de la tabla `receta_detalles`
--
ALTER TABLE `receta_detalles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=207;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `ventas`
--
ALTER TABLE `ventas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `venta_detalles`
--
ALTER TABLE `venta_detalles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `materiales`
--
ALTER TABLE `materiales`
  ADD CONSTRAINT `fk_material_distribuidor` FOREIGN KEY (`distribuidor_id`) REFERENCES `distribuidores` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Filtros para la tabla `recetas`
--
ALTER TABLE `recetas`
  ADD CONSTRAINT `fk_receta_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `receta_detalles`
--
ALTER TABLE `receta_detalles`
  ADD CONSTRAINT `fk_detalle_receta` FOREIGN KEY (`receta_id`) REFERENCES `recetas` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_detalle_receta_material` FOREIGN KEY (`material_id`) REFERENCES `materiales` (`id`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `venta_detalles`
--
ALTER TABLE `venta_detalles`
  ADD CONSTRAINT `fk_detalle_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_detalle_venta` FOREIGN KEY (`venta_id`) REFERENCES `ventas` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
