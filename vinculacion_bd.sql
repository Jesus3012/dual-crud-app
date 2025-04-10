-- phpMyAdmin SQL Dump
-- version 4.6.5.2
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 10-04-2025 a las 09:31:48
-- Versión del servidor: 10.1.21-MariaDB
-- Versión de PHP: 7.1.1

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `vinculacion_bd`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `p_vinculacion`
--

CREATE TABLE `p_vinculacion` (
  `id` int(11) NOT NULL,
  `nombre_empresa` varchar(255) NOT NULL,
  `direccion` text NOT NULL,
  `contacto_nombre` varchar(255) NOT NULL,
  `contacto_puesto` varchar(255) NOT NULL,
  `correo_electronico` varchar(255) NOT NULL,
  `telefono` varchar(255) DEFAULT NULL,
  `pagina_web` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `p_vinculacion`
--

INSERT INTO `p_vinculacion` (`id`, `nombre_empresa`, `direccion`, `contacto_nombre`, `contacto_puesto`, `correo_electronico`, `telefono`, `pagina_web`) VALUES
(1, 'VWGAM', 'Autopista Mexico - Puebla Km. 116 San Lorenzo Almecatla Cuautlancingo, Puebla. C.P. 72700', 'Martha Carvajal Viloria', 'Especialista Vinculación y Estrategia Educativa', 'martha.carvajal@vw.com.mx', '800 012 VGAM (8426)', 'vwgroupacademy.mx'),
(2, 'BENTELER de Mexico, S.A. de C.V.', 'Prol. Diagonal Defensores de la Republica No.999 Corredor Industrial La Ciénega Norte | 72260 Puebla | México.', 'Carlos Sánchez', 'Technical Training Center', 'Carlos.Sanchez@benteler.com', '+52 (222) 223-2063 | +52 (222) 4818365', 'www.benteler.com'),
(3, 'UNICAR PLASTICS', 'Ignacio Mariscal No. 2, Ignacio Mariscal Col-C, San Pablo Xochimehuacan, 72014 Heroica Puebla de Zaragoza, Pue.', 'Yeni De la Cruz Méndez', 'Coordinador de Formación y Desarrollo', 'ydelacruz@unicarplastics.com', '+52 2222887474', 'www.unicarplastics.com'),
(4, 'SAMVARDHANA MOTHERSON INNOVATIVE AUTOSYSTEMS DE MÉXICO S.A. DE C.V.', 'Calle Circuito Sur número 10, Colonia Zona Industrial Chachapa, Municipio de Amozoc, Puebla, C.P. 72990.', 'Andrea Sánchez', 'Especialista en Atracción de Talento y Desarrollo', 'andrea.sanchez@motherson.com', '+52 222 223 17 01 | +52 2223 51 94 68', 'www.motherson.com'),
(5, 'SMP AUTOMOTIVE SYSTEMS MEXICO, S.A. DE C.V.', 'Avenida Tlaxcala número 480, San Juan Cuautlancingo, Cuautlancingo, Puebla C.P. 72700.', 'Elena Cervantes Mejía', 'Directora de Recursos Humanos', 'elena.cervantes@motherson.com', '+52 223 2753460 Ext. 2020 | 221105 4225', 'www.motherson.com'),
(6, 'KIRLIAN AUTOMATION S.A. DE C.V.', 'Privada 22 A, Poniente 3114, Valle Dorado Puebla, Puebla, C.P. 72070.', 'Alejandra Rosales', 'Jefa del Departamento de Recursos Humanos', 'alejandra.rb@kirlianautomation.com', '+52 553 432 3584', 'www.kirlianautomation.com'),
(7, 'TENNECO / Planta Cojinetes Puebla', 'Calz. Ignacio Zaragoza, Corredor Industrial la Ciénega, 72220 Puebla, Pue.', 'Lourdes Castillo Ballinas', 'Training Coordinator Powertrain', 'Lourdes.Castillo@tenneco.com', '+52 (222) 141 1090 ext.4064 | +52 (222) 332 6345', 'tenneco.com');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `p_vinculacion`
--
ALTER TABLE `p_vinculacion`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `correo_electronico` (`correo_electronico`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `p_vinculacion`
--
ALTER TABLE `p_vinculacion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
