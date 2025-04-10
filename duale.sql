-- phpMyAdmin SQL Dump
-- version 4.6.5.2
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 08-04-2025 a las 08:54:50
-- Versión del servidor: 10.1.21-MariaDB
-- Versión de PHP: 7.1.1

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `duale`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `altas`
--

CREATE TABLE `altas` (
  `id` int(11) NOT NULL,
  `puesto_trabajo` varchar(60) NOT NULL,
  `area` varchar(30) NOT NULL,
  `nombre_puesto` varchar(50) NOT NULL,
  `objetivo_puesto` varchar(256) NOT NULL,
  `actividades_etapas` varchar(100) NOT NULL,
  `cuatrimestre` enum('Primero','Segundo','Tercero','Cuarto','Quinto','Sexto','Séptimo','Octavo','Noveno','Décimo','Onceavo') NOT NULL,
  `asignatura` varchar(30) NOT NULL,
  `unidad_aprendizaje` tinyint(2) NOT NULL,
  `resultado_aprendizaje` varchar(256) NOT NULL,
  `estudianteA_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `altas`
--

INSERT INTO `altas` (`id`, `puesto_trabajo`, `area`, `nombre_puesto`, `objetivo_puesto`, `actividades_etapas`, `cuatrimestre`, `asignatura`, `unidad_aprendizaje`, `resultado_aprendizaje`, `estudianteA_id`) VALUES
(5, 'Gerente', 'TIC`S', 'Gerente de operaciones', 'Saber manejar los diferentes dispositivos', 'Canalizacion ', 'Onceavo', 'Gerente', 1, 'Exito', 88);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `convenios_documentos`
--

CREATE TABLE `convenios_documentos` (
  `id` int(11) NOT NULL,
  `empresa_nombre` varchar(255) NOT NULL,
  `acta_constitutiva` varchar(255) DEFAULT NULL,
  `nombramiento_representante_legal` varchar(255) DEFAULT NULL,
  `comprobante_domiciliario` varchar(255) DEFAULT NULL,
  `convenio_documento` varchar(255) DEFAULT NULL,
  `fecha_creacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `convenios_documentos`
--

INSERT INTO `convenios_documentos` (`id`, `empresa_nombre`, `acta_constitutiva`, `nombramiento_representante_legal`, `comprobante_domiciliario`, `convenio_documento`, `fecha_creacion`) VALUES
(2, 'Puebla', 'uploads\\1742780534950.docx', 'uploads\\1742780534950.docx', 'uploads\\1742780534950.docx', 'uploads\\1742780534950.docx', '2025-03-24 01:42:14'),
(3, 'UTP', 'uploads\\1743912759367.docx', 'uploads\\1743912759368.docx', 'uploads\\1743912759368.docx', 'uploads\\1743912759368.docx', '2025-04-06 04:12:39');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `encuestas`
--

CREATE TABLE `encuestas` (
  `id` int(11) NOT NULL,
  `nombre_encuesta` varchar(255) NOT NULL,
  `descripcion` text,
  `fecha_creacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `encuestas`
--

INSERT INTO `encuestas` (`id`, `nombre_encuesta`, `descripcion`, `fecha_creacion`) VALUES
(1, 'agua', 'Preguntas', '2025-04-02 19:51:50');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `estudiantes`
--

CREATE TABLE `estudiantes` (
  `id` int(11) NOT NULL,
  `matricula` varchar(50) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `fechaNacimiento` date NOT NULL,
  `curp` varchar(20) NOT NULL,
  `genero` varchar(10) NOT NULL,
  `division` varchar(50) NOT NULL,
  `programaEstudios` varchar(100) NOT NULL,
  `seguridadSocial` varchar(50) NOT NULL,
  `status` varchar(50) NOT NULL,
  `cuatrimestre` int(11) NOT NULL,
  `correoElectronico` varchar(100) NOT NULL,
  `telefono` varchar(15) NOT NULL,
  `usuario` varchar(50) NOT NULL,
  `password` varchar(255) DEFAULT NULL,
  `rol` varchar(50) NOT NULL DEFAULT 'alumno',
  `carnet` varchar(255) DEFAULT NULL,
  `idDirector` int(11) DEFAULT NULL,
  `idVinculacion` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Volcado de datos para la tabla `estudiantes`
--

INSERT INTO `estudiantes` (`id`, `matricula`, `nombre`, `fechaNacimiento`, `curp`, `genero`, `division`, `programaEstudios`, `seguridadSocial`, `status`, `cuatrimestre`, `correoElectronico`, `telefono`, `usuario`, `password`, `rol`, `carnet`, `idDirector`, `idVinculacion`) VALUES
(88, 'A123456789', 'Juan Pérez Gómez', '2000-03-15', 'PEGU000315HDFRMN09', 'M', 'Ingeniería', 'Ingeniería en Sistemas Computacionales', 'IMSS', 'Activo', 3, 'juan.perez@mail.com', '5551234567', 'J1', '$2b$10$r01h5Ixzge0U1XUKVHX4Zed4SuVVYv52LlFtqWFg2kXq/y9m7Es7e', 'alumno', NULL, NULL, NULL),
(89, 'A987654321', 'Ana María Rodríguez', '1999-07-21', 'RODA990721MDFRRN01', 'F', 'Arquitectura', 'Arquitectura y Urbanismo', 'ISSSTE', 'Activo', 5, 'ana.rodriguez@mail.com', '5557654321', 'A1', '$2b$10$2GsueiGtovaZgRKtdZaqPeRwPB/3Z2vzrWUO1pWSz/oBFr1WAb6yC', 'alumno', NULL, NULL, NULL),
(90, 'UTP0149245', 'Angel David Moreno Aragon', '2003-06-06', 'PEGU000315HDFRMN09', 'M', 'TICS', 'Ingenieria en Sistemas', 'IMSS', 'Activo', 11, 'angel.aragon@mail.com', '5551234567', 'd1', '$2b$10$QGrO.EXQR0Fx.kjJ/aM4Y.vs85ldaEY6fiv5z1TyhEywBKW8uoGf2', 'alumno', NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `evaluaciones`
--

CREATE TABLE `evaluaciones` (
  `id` int(11) NOT NULL,
  `id_estudiante` int(11) NOT NULL,
  `id_tutor_externo` int(11) DEFAULT NULL,
  `id_tutor_interno` int(11) DEFAULT NULL,
  `portafolio_evidencias` varchar(2) DEFAULT NULL,
  `producto` varchar(2) DEFAULT NULL,
  `Evaluacion_final` varchar(25) DEFAULT NULL,
  `fecha_evaluacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Volcado de datos para la tabla `evaluaciones`
--

INSERT INTO `evaluaciones` (`id`, `id_estudiante`, `id_tutor_externo`, `id_tutor_interno`, `portafolio_evidencias`, `producto`, `Evaluacion_final`, `fecha_evaluacion`) VALUES
(18, 88, NULL, 14, NULL, '7', NULL, '2025-04-08 06:45:39'),
(19, 90, 11, NULL, '9', NULL, NULL, '2025-04-08 06:48:32');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `preguntas`
--

CREATE TABLE `preguntas` (
  `id` int(11) NOT NULL,
  `id_encuesta` int(11) NOT NULL,
  `texto_pregunta` varchar(500) NOT NULL,
  `fecha_creacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `preguntas`
--

INSERT INTO `preguntas` (`id`, `id_encuesta`, `texto_pregunta`, `fecha_creacion`) VALUES
(1, 1, '¿Cómo calificarías nuestra atención al cliente?', '2025-04-02 19:51:50'),
(2, 1, '¿Qué tan fácil fue navegar por nuestro sitio web?', '2025-04-02 19:51:50'),
(3, 1, '¿Qué tan satisfecho/a estás con los productos/servicios que ofrecemos?', '2025-04-02 19:51:50'),
(4, 1, '¿Recomendarías nuestro servicio a otras personas?', '2025-04-02 19:51:50');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `respuestas`
--

CREATE TABLE `respuestas` (
  `id` int(11) NOT NULL,
  `id_encuesta` int(11) NOT NULL,
  `id_tutor` int(11) NOT NULL,
  `id_pregunta` int(11) NOT NULL,
  `respuesta` text NOT NULL,
  `fecha_creacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `seguimiento`
--

CREATE TABLE `seguimiento` (
  `id` int(11) NOT NULL,
  `estudiante_id` int(11) NOT NULL,
  `tutor_externo_id` int(11) DEFAULT NULL,
  `utp_director_id` int(11) DEFAULT NULL,
  `retroalimentacion` text NOT NULL,
  `comentario` text NOT NULL,
  `fecha` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `seguimiento`
--

INSERT INTO `seguimiento` (`id`, `estudiante_id`, `tutor_externo_id`, `utp_director_id`, `retroalimentacion`, `comentario`, `fecha`) VALUES
(30, 88, NULL, 14, 'Buen trabajo', 'Buen trabajo', '2025-04-08 06:42:51'),
(31, 90, 11, NULL, 'Buen desepeño', 'Buen desepeño', '2025-04-08 06:47:52');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tutor_externo`
--

CREATE TABLE `tutor_externo` (
  `id` int(20) NOT NULL,
  `nombre_Tutor` varchar(50) NOT NULL,
  `telefono_Tutor` int(10) NOT NULL,
  `correo_electronico_Tutor` varchar(30) NOT NULL,
  `usuario` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `rol` enum('tutorExterno','otroRol') NOT NULL DEFAULT 'tutorExterno',
  `id_alumno` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `tutor_externo`
--

INSERT INTO `tutor_externo` (`id`, `nombre_Tutor`, `telefono_Tutor`, `correo_electronico_Tutor`, `usuario`, `password`, `rol`, `id_alumno`) VALUES
(11, 'TE', 2147483647, 'te@mail.com', 'TutorE', '$2b$10$6KXQlZ6Oc3B4/QLmmhoDZe8UPjDJBy5/uy5TiXMZL9UdupECrNPeK', 'tutorExterno', 90);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `usuario` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `rol` enum('administrador','director','vinculacion') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `usuario`, `password`, `rol`) VALUES
(10, 'Jesus', '$2b$10$YonUxtrAwb1.ud/KhGnEBevOhWs2X6Ex2CdCQwq210IWqugn/iyeq', 'director'),
(11, 'V', '$2b$10$NjbpG/0mzGoDN8rX17UVW.PmEA5H6VFR7hqOhN5q2yvHzU2FR/7/K', 'vinculacion'),
(14, 'Angel1', '$2b$10$VCGsknn5kQ3.RSsOpQtpp.2cjGlYXmDcvZrs.W9C3FGK1.Dszt9/S', 'administrador');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `utp_directores`
--

CREATE TABLE `utp_directores` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `telefono` varchar(10) NOT NULL,
  `correoElectronico` varchar(30) NOT NULL,
  `usuario` varchar(30) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `rol` enum('tutorInterno','otroRol') NOT NULL DEFAULT 'tutorInterno',
  `id_alumno` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Volcado de datos para la tabla `utp_directores`
--

INSERT INTO `utp_directores` (`id`, `nombre`, `telefono`, `correoElectronico`, `usuario`, `password`, `rol`, `id_alumno`) VALUES
(14, 'ti', '+52 (222) ', 'ti@mail.com', 'TutorI', '$2b$10$vjMaLnzS7CO7eWU2zQFBCOkY6y3UWEJscgKvGsJffaBEXwQIu2sfq', 'tutorInterno', 88);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `vinculacion`
--

CREATE TABLE `vinculacion` (
  `id` int(11) NOT NULL,
  `nombre_empresa` varchar(50) NOT NULL,
  `direccion` text NOT NULL,
  `contacto_nombre` varchar(255) NOT NULL,
  `contacto_puesto` varchar(255) NOT NULL,
  `correo_electronico` varchar(255) NOT NULL,
  `telefono` varchar(255) DEFAULT NULL,
  `pagina_web` varchar(255) DEFAULT NULL,
  `estado_convenio` enum('activo','renovado','vencido') NOT NULL DEFAULT 'activo',
  `fecha_inicio` date NOT NULL,
  `fecha_fin` date NOT NULL,
  `sector` enum('industrial','automotriz','tecnológico','financiero','comercial','salud','educativo','otro') NOT NULL,
  `tamano_empresa` enum('pequeña','mediana','grande') NOT NULL,
  `ubicacion` varchar(255) NOT NULL,
  `id_estudiante` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `vinculacion`
--

INSERT INTO `vinculacion` (`id`, `nombre_empresa`, `direccion`, `contacto_nombre`, `contacto_puesto`, `correo_electronico`, `telefono`, `pagina_web`, `estado_convenio`, `fecha_inicio`, `fecha_fin`, `sector`, `tamano_empresa`, `ubicacion`, `id_estudiante`) VALUES
(18, 'VWGAM', 'Autopista Mexico - Puebla Km. 116 San Lorenzo Almecatla Cuautlancingo, Puebla. C.P. 72700', 'Martha Carvajal Viloria', 'Especialista Vinculación y Estrategia Educativa', 'martha.carvajal@vw.com.mx', '800 012 VGAM (8426)', 'vwgroupacademy.mx', 'activo', '0000-00-00', '0000-00-00', 'industrial', 'pequeña', '', 90),
(19, 'UNICAR PLASTICS', 'Ignacio Mariscal No. 2, Ignacio Mariscal Col-C, San Pablo Xochimehuacan, 72014 Heroica Puebla de Zaragoza, Pue.', 'Yeni De la Cruz Méndez', 'Coordinador de Formación y Desarrollo', 'ydelacruz@unicarplastics.com', '+52 2222887474', 'www.unicarplastics.com', 'activo', '0000-00-00', '0000-00-00', 'industrial', 'pequeña', '', 88);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `altas`
--
ALTER TABLE `altas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `altas_ibfk_1` (`estudianteA_id`);

--
-- Indices de la tabla `convenios_documentos`
--
ALTER TABLE `convenios_documentos`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `encuestas`
--
ALTER TABLE `encuestas`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `estudiantes`
--
ALTER TABLE `estudiantes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idDirector` (`idDirector`),
  ADD KEY `idVinculacion` (`idVinculacion`);

--
-- Indices de la tabla `evaluaciones`
--
ALTER TABLE `evaluaciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_tutor_interno` (`id_tutor_interno`),
  ADD KEY `evaluaciones_ibfk_1` (`id_estudiante`),
  ADD KEY `evaluaciones_ibfk_2` (`id_tutor_externo`);

--
-- Indices de la tabla `preguntas`
--
ALTER TABLE `preguntas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_encuesta` (`id_encuesta`);

--
-- Indices de la tabla `respuestas`
--
ALTER TABLE `respuestas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_encuesta` (`id_encuesta`),
  ADD KEY `id_pregunta` (`id_pregunta`);

--
-- Indices de la tabla `seguimiento`
--
ALTER TABLE `seguimiento`
  ADD PRIMARY KEY (`id`),
  ADD KEY `estudiante_id` (`estudiante_id`),
  ADD KEY `tutor_externo_id` (`tutor_externo_id`),
  ADD KEY `utp_director_id` (`utp_director_id`);

--
-- Indices de la tabla `tutor_externo`
--
ALTER TABLE `tutor_externo`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_tutor_estudiante` (`id_alumno`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `usuario` (`usuario`);

--
-- Indices de la tabla `utp_directores`
--
ALTER TABLE `utp_directores`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_utp_directores_alumno` (`id_alumno`);

--
-- Indices de la tabla `vinculacion`
--
ALTER TABLE `vinculacion`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `correo_electronico` (`correo_electronico`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `altas`
--
ALTER TABLE `altas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;
--
-- AUTO_INCREMENT de la tabla `convenios_documentos`
--
ALTER TABLE `convenios_documentos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;
--
-- AUTO_INCREMENT de la tabla `encuestas`
--
ALTER TABLE `encuestas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;
--
-- AUTO_INCREMENT de la tabla `estudiantes`
--
ALTER TABLE `estudiantes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=91;
--
-- AUTO_INCREMENT de la tabla `evaluaciones`
--
ALTER TABLE `evaluaciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;
--
-- AUTO_INCREMENT de la tabla `preguntas`
--
ALTER TABLE `preguntas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;
--
-- AUTO_INCREMENT de la tabla `respuestas`
--
ALTER TABLE `respuestas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;
--
-- AUTO_INCREMENT de la tabla `seguimiento`
--
ALTER TABLE `seguimiento`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;
--
-- AUTO_INCREMENT de la tabla `tutor_externo`
--
ALTER TABLE `tutor_externo`
  MODIFY `id` int(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;
--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;
--
-- AUTO_INCREMENT de la tabla `utp_directores`
--
ALTER TABLE `utp_directores`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;
--
-- AUTO_INCREMENT de la tabla `vinculacion`
--
ALTER TABLE `vinculacion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;
--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `altas`
--
ALTER TABLE `altas`
  ADD CONSTRAINT `altas_ibfk_1` FOREIGN KEY (`estudianteA_id`) REFERENCES `estudiantes` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `estudiantes`
--
ALTER TABLE `estudiantes`
  ADD CONSTRAINT `estudiantes_ibfk_2` FOREIGN KEY (`idDirector`) REFERENCES `utp_directores` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `estudiantes_ibfk_3` FOREIGN KEY (`idVinculacion`) REFERENCES `vinculacion` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Filtros para la tabla `evaluaciones`
--
ALTER TABLE `evaluaciones`
  ADD CONSTRAINT `evaluaciones_ibfk_1` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiantes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `evaluaciones_ibfk_2` FOREIGN KEY (`id_tutor_externo`) REFERENCES `tutor_externo` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `evaluaciones_ibfk_3` FOREIGN KEY (`id_tutor_interno`) REFERENCES `utp_directores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `preguntas`
--
ALTER TABLE `preguntas`
  ADD CONSTRAINT `preguntas_ibfk_1` FOREIGN KEY (`id_encuesta`) REFERENCES `encuestas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `respuestas`
--
ALTER TABLE `respuestas`
  ADD CONSTRAINT `respuestas_ibfk_1` FOREIGN KEY (`id_encuesta`) REFERENCES `encuestas` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `respuestas_ibfk_2` FOREIGN KEY (`id_pregunta`) REFERENCES `preguntas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `seguimiento`
--
ALTER TABLE `seguimiento`
  ADD CONSTRAINT `seguimiento_ibfk_1` FOREIGN KEY (`estudiante_id`) REFERENCES `estudiantes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `seguimiento_ibfk_2` FOREIGN KEY (`tutor_externo_id`) REFERENCES `tutor_externo` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `seguimiento_ibfk_3` FOREIGN KEY (`utp_director_id`) REFERENCES `utp_directores` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `tutor_externo`
--
ALTER TABLE `tutor_externo`
  ADD CONSTRAINT `fk_tutor_estudiante` FOREIGN KEY (`id_alumno`) REFERENCES `estudiantes` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `utp_directores`
--
ALTER TABLE `utp_directores`
  ADD CONSTRAINT `fk_utp_directores_alumno` FOREIGN KEY (`id_alumno`) REFERENCES `estudiantes` (`id`) ON DELETE SET NULL;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
