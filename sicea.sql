-- phpMyAdmin SQL Dump
-- version 4.6.5.2
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 10-04-2025 a las 09:31:41
-- Versión del servidor: 10.1.21-MariaDB
-- Versión de PHP: 7.1.1

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `sicea`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `estudiantes`
--

CREATE TABLE `estudiantes` (
  `matricula` varchar(20) NOT NULL,
  `nombre` varchar(100) DEFAULT NULL,
  `fecha_nacimiento` date DEFAULT NULL,
  `curp` varchar(18) DEFAULT NULL,
  `genero` char(1) DEFAULT NULL,
  `division` varchar(50) DEFAULT NULL,
  `programa_estudios` varchar(100) DEFAULT NULL,
  `seguridad_social` varchar(50) DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL,
  `cuatrimestre` int(11) DEFAULT NULL,
  `correo_electronico` varchar(100) DEFAULT NULL,
  `telefono` varchar(15) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Volcado de datos para la tabla `estudiantes`
--

INSERT INTO `estudiantes` (`matricula`, `nombre`, `fecha_nacimiento`, `curp`, `genero`, `division`, `programa_estudios`, `seguridad_social`, `status`, `cuatrimestre`, `correo_electronico`, `telefono`) VALUES
('A123456789', 'Juan Pérez Gómez', '2000-03-15', 'PEGU000315HDFRMN09', 'M', 'Ingeniería', 'Ingeniería en Sistemas Computacionales', 'IMSS', 'Activo', 3, 'juan.perez@mail.com', '5551234567'),
('A12349', 'Juanaz', '2000-03-15', 'PEGU000315HDFRMN09', 'M', 'Ingeniería', 'Ingeniería en Sistemas Computacionales', 'IMSS', 'Activo', 3, 'juan.perez@mail.com', '5551234567'),
('A987654321', 'Ana María Rodríguez', '1999-07-21', 'RODA990721MDFRRN01', 'F', 'Arquitectura', 'Arquitectura y Urbanismo', 'ISSSTE', 'Activo', 5, 'ana.rodriguez@mail.com', '5557654321'),
('B112233445', 'Carlos Martínez López', '2001-10-10', 'MALC011010HDFRRS09', 'M', 'Medicina', 'Medicina General', 'IMSS', 'Activo', 2, 'carlos.martinez@mail.com', '5559876543'),
('utp0149245', 'jose', '2025-02-13', 'asdads', 'm', 'asdsd', 'dsadsd', 'adsdsa', 'asad', 3, 'saddasd@gm', '2222'),
('utp0153287', 'jesus', '2025-02-13', 'asdads', 'm', 'asdsdsasa', 'sasasassaas', 'adsdsaasasa', 'asadasa', 7, 'sadddsaads@gmail', '2222');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `estudiantes`
--
ALTER TABLE `estudiantes`
  ADD PRIMARY KEY (`matricula`);

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
