const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const cors = require('cors'); // Importa CORS
require('dotenv').config();

const app = express();
const PORT = 3000;
const SECRET_KEY = "tu_secreto_super_seguro";

app.use(express.json());
app.use(cors()); // Habilita CORS

// Conexión a la base de datos sicea
const dbSicea = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'sicea'
});

// Conexión a la base de datos duale
const dbDuale = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'duale'
})

// Conexión a la nueva base de datos VINCULACION
const dbVinculacion = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'vinculacion_bd'
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads'); // Carpeta donde se guardarán los archivos
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Nombre del archivo con la extensión original
  }
});

// Filtro de archivos (acepta cualquier tipo de archivo)
const fileFilter = (req, file, cb) => {
  // Acepta cualquier tipo de archivo
  cb(null, true); // Siempre true, lo que permite todos los archivos
};

// Inicialización de multer
const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter
});

const storageCarnet = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads/carnets'); // Carpeta donde se guardarán los carnets
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Nombre del archivo con timestamp y extensión
  },
});

// Crear el middleware multer para manejar los carnets
const uploadCarnet = multer({ storage: storageCarnet });

// Obtener estudiantes desde la base de datos duale
app.get('/estudiantes', (req, res) => {
  dbDuale.query('SELECT * FROM estudiantes', (err, results) => {
    if (err) {
      console.error('Error al obtener estudiantes:', err);
      res.status(500).json({ error: 'Error al obtener estudiantes' });
    } else {
      res.json(results);
    }
  });
});

// Buscar estudiante por matrícula en SICEA
app.get('/buscar-estudiante/:matricula', (req, res) => {
  const { matricula } = req.params;

  // Consultar el estudiante en la base de datos SICEA por matrícula
  dbSicea.query('SELECT * FROM estudiantes WHERE matricula = ?', [matricula], (err, results) => {
    if (err) {
      console.error('Error al buscar estudiante:', err);
      return res.status(500).json({ error: 'Error interno del servidor' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Matrícula no encontrada' });
    }

    res.json(results[0]); // Devolver solo el primer resultado
  });
});

app.post('/registrar-manualmente-duale', async (req, res) => {
  const {
      matricula, nombre, fecha_nacimiento, curp, genero, division,
      programa_estudios, seguridad_social, status, cuatrimestre, 
      correo_electronico, telefono, usuario, password
  } = req.body;

  try {
      // Verificar si la matrícula ya existe en la base de datos Duale
      const [results] = await dbDuale.promise().query(
          'SELECT COUNT(*) AS count FROM estudiantes WHERE matricula = ?', 
          [matricula]
      );

      if (results[0].count > 0) {
          return res.status(400).json({ error: 'Matrícula duplicada. Ya existe un estudiante con esta matrícula en la base de datos.' });
      }

      // Encriptar la contraseña con bcrypt
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insertar el estudiante con los nuevos campos
      await dbDuale.promise().query(
          `INSERT INTO estudiantes 
          (matricula, nombre, fechaNacimiento, curp, genero, division, 
          programaEstudios, seguridadSocial, status, cuatrimestre, 
          correoElectronico, telefono, usuario, password, rol) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'alumno')`,
          [matricula, nombre, fecha_nacimiento, curp, genero, division, 
          programa_estudios, seguridad_social, status, cuatrimestre, 
          correo_electronico, telefono, usuario, hashedPassword]
      );

      res.json({ message: 'Estudiante registrado en la base de datos duale con usuario y contraseña encriptada' });

  } catch (error) {
      console.error('Error en el proceso:', error);
      res.status(500).json({ error: 'Error al registrar estudiante en la base de datos duale' });
  }
});
  
app.post('/registrar-estudiante-duale', async (req, res) => {
  try {
      const {
          matricula, nombre, fechaNacimiento, curp, genero, division,
          programaEstudios, seguridadSocial, status, cuatrimestre,
          correoElectronico, telefono, usuario, password
      } = req.body;

      // Verificar que ningún campo obligatorio esté vacío
      if (!matricula || !nombre || !fechaNacimiento || !curp || !genero || !division || 
          !programaEstudios || !seguridadSocial || !status || !correoElectronico || 
          !telefono || !usuario || !password) {
          return res.status(400).json({ error: 'Todos los campos obligatorios deben ser llenados.' });
      }

      // Convertir cuatrimestre a número para evitar errores de tipo
      const cuatrimestreNum = parseInt(cuatrimestre, 10);
      if (isNaN(cuatrimestreNum) || cuatrimestreNum <= 0) {
          return res.status(400).json({ error: 'El cuatrimestre debe ser un número válido.' });
      }

      // Verificar si la matrícula ya existe
      const [existingStudents] = await dbDuale.promise().query('SELECT * FROM estudiantes WHERE matricula = ?', [matricula]);

      if (existingStudents.length > 0) {
          return res.status(400).json({ error: 'Matrícula duplicada. Ya existe un estudiante con esta matrícula.' });
      }

      // Verificar si el usuario ya existe
      const [existingUsers] = await dbDuale.promise().query('SELECT * FROM estudiantes WHERE usuario = ?', [usuario]);

      if (existingUsers.length > 0) {
          return res.status(400).json({ error: 'El nombre de usuario ya está en uso.' });
      }

      // Encriptar la contraseña antes de guardarla
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Insertar el nuevo estudiante con usuario y contraseña encriptada
      await dbDuale.promise().query(
          'INSERT INTO estudiantes (matricula, nombre, fechaNacimiento, curp, genero, division, programaEstudios, seguridadSocial, status, cuatrimestre, correoElectronico, telefono, usuario, password) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [matricula, nombre, fechaNacimiento, curp, genero, division, programaEstudios, seguridadSocial, status, cuatrimestreNum, correoElectronico, telefono, usuario, hashedPassword]
      );

      res.json({ message: 'Estudiante registrado exitosamente en la base de datos duale' });

  } catch (error) {
      console.error('Error al registrar estudiante:', error);
      res.status(500).json({ error: 'Error al registrar estudiante en la base de datos duale' });
  }
});
  
app.post("/registrar-tutor-interno", async (req, res) => {
  const { nombre, telefono, correoElectronico, usuario, password, id_alumno } = req.body;

  // Validación de campos obligatorios
  if (!nombre || !telefono || !correoElectronico || !usuario || !password) {
    return res.status(400).json({ error: "Faltan datos obligatorios" });
  }

  try {
    // Hashear la contraseña con bcryptjs
    const hashedPassword = await bcrypt.hash(password, 10); // 10 rondas de salting

    // Insertar en la base de datos
    dbDuale.query(
      "INSERT INTO utp_directores (nombre, telefono, correoElectronico, usuario, password, rol, id_alumno) VALUES (?, ?, ?, ?, ?, 'tutorInterno', ?)",
      [nombre, telefono, correoElectronico, usuario, hashedPassword, id_alumno || null],
      (err, result) => {
        if (err) {
          console.error("Error al registrar tutor:", err);
          return res.status(500).json({ error: "Error al registrar tutor" });
        }

        res.json({ message: "Tutor registrado correctamente" });
      }
    );
  } catch (error) {
    console.error("Error al hashear contraseña:", error);
    return res.status(500).json({ error: "Error al procesar la contraseña" });
  }
});

  //  Obtener datos de una empresa desde `p_vinculacion`
  app.get('/empresa/:nombre', (req, res) => {
    const { nombre } = req.params;
    dbVinculacion.query(
      'SELECT * FROM p_vinculacion WHERE nombre_empresa = ?',
      [nombre],
      (err, results) => {
        if (err) {
          console.error('Error al obtener empresa:', err);
          res.status(500).json({ error: 'Error al obtener empresa' });
        } else if (results.length === 0) {
          res.status(404).json({ error: 'Empresa no encontrada' });
        } else {
          res.json(results[0]);
        }
      }
    );
  });
  
  // Subir datos de una empresa de `p_vinculacion` a `vinculacion` en `duale`
  app.post('/subir-empresa', (req, res) => {
    const { nombre_empresa, direccion, contacto_nombre, contacto_puesto, correo_electronico, telefono, pagina_web } = req.body;
  
    // Verificar si la empresa ya existe
    dbDuale.query(
      'SELECT * FROM vinculacion WHERE nombre_empresa = ?',
      [nombre_empresa],
      (err, results) => {
        if (err) {
          console.error('Error al verificar empresa:', err);
          return res.status(500).json({ error: 'Error al verificar empresa en vinculacion' });
        }
  
        if (results.length > 0) {
          return res.status(400).json({ error: 'La empresa ya está registrada' });
        }
  
        // Insertar la nueva empresa si no existe
        dbDuale.query(
          'INSERT INTO vinculacion (nombre_empresa, direccion, contacto_nombre, contacto_puesto, correo_electronico, telefono, pagina_web) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [nombre_empresa, direccion, contacto_nombre, contacto_puesto, correo_electronico, telefono, pagina_web],
          (err) => {
            if (err) {
              console.error('Error al insertar empresa:', err);
              return res.status(500).json({ error: 'Error al insertar empresa en vinculacion' });
            }
            res.json({ message: 'Empresa subida correctamente' });
          }
        );
      }
    );
  });

  app.post('/registrar-usuario', async (req, res) => {
    const { usuario, password, rol } = req.body;
  
    try {
      // Encriptar la contraseña antes de almacenarla
      const hashedPassword = await bcrypt.hash(password, 10); // 10 es el "salt rounds"
  
      dbDuale.query(
        'INSERT INTO usuarios (usuario, password, rol) VALUES (?, ?, ?)',
        [usuario, hashedPassword, rol],
        (err, results) => {
          if (err) {
            console.error('Error al registrar usuario:', err);
            return res.status(500).json({ error: 'Error al registrar usuario' });
          }
          res.json({ message: 'Usuario registrado exitosamente' });
        }
      );
    } catch (err) {
      console.error('Error al encriptar contraseña:', err);
      res.status(500).json({ error: 'Error al registrar usuario' });
    }
  });
  
  app.post('/login', (req, res) => {
    const { usuario, password } = req.body;

    // Buscar en la tabla 'usuarios'
    dbDuale.query('SELECT * FROM usuarios WHERE usuario = ?', [usuario], async (err, results) => {
        if (err) {
            console.error('Error en la consulta:', err);
            return res.status(500).json({ error: 'Error del servidor' });
        }

        if (results.length > 0) {
            const user = results[0];
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ error: 'Contraseña incorrecta' });
            }

            const token = jwt.sign({ id: user.id, role: user.rol }, SECRET_KEY, { expiresIn: '1h' });
            return res.json({ token, role: user.rol, userId: user.id });
        }

        // Buscar en la tabla 'tutor_externo'
        dbDuale.query('SELECT * FROM tutor_externo WHERE usuario = ?', [usuario], async (err, results) => {
            if (err) {
                console.error('Error en la consulta:', err);
                return res.status(500).json({ error: 'Error del servidor' });
            }

            if (results.length > 0) {
                const tutor = results[0];
                const isMatch = await bcrypt.compare(password, tutor.password);
                if (!isMatch) {
                    return res.status(401).json({ error: 'Contraseña incorrecta' });
                }

                const token = jwt.sign({ id: tutor.id, role: tutor.rol }, SECRET_KEY, { expiresIn: '1h' });
                return res.json({ token, role: tutor.rol, userId: tutor.id });
            }

            // Buscar en la tabla 'utp_directores'
            dbDuale.query('SELECT * FROM utp_directores WHERE usuario = ?', [usuario], async (err, results) => {
                if (err) {
                    console.error('Error en la consulta:', err);
                    return res.status(500).json({ error: 'Error del servidor' });
                }

                if (results.length > 0) {
                    const director = results[0];
                    const isMatch = await bcrypt.compare(password, director.password);
                    if (!isMatch) {
                        return res.status(401).json({ error: 'Contraseña incorrecta' });
                    }

                    const token = jwt.sign({ id: director.id, role: director.rol }, SECRET_KEY, { expiresIn: '1h' });
                    return res.json({ token, role: director.rol, userId: director.id });
                }

                // Buscar en la tabla 'estudiantes'
                dbDuale.query('SELECT * FROM estudiantes WHERE usuario = ?', [usuario], async (err, results) => {
                    if (err) {
                        console.error('Error en la consulta:', err);
                        return res.status(500).json({ error: 'Error del servidor' });
                    }

                    if (results.length > 0) {
                        const estudiante = results[0];
                        const isMatch = await bcrypt.compare(password, estudiante.password);
                        if (!isMatch) {
                            return res.status(401).json({ error: 'Contraseña incorrecta' });
                        }

                        const token = jwt.sign({ id: estudiante.id, role: estudiante.rol }, SECRET_KEY, { expiresIn: '1h' });
                        return res.json({ token, role: estudiante.rol, userId: estudiante.id });
                    }

                    // Si no está en ninguna tabla
                    return res.status(401).json({ error: 'Usuario no encontrado' });
                });
            });
        });
    });
});

app.post("/tutores-externos", (req, res) => {
  const { nombre_Tutor, telefono_Tutor, correo_electronico_Tutor, usuario, password, id_alumno } = req.body;

  if (!nombre_Tutor || !telefono_Tutor || !correo_electronico_Tutor || !usuario || !password) {
    return res.status(400).json({ error: "Faltan datos obligatorios" });
  }

  // Encriptar la contraseña
  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) return res.status(500).json({ error: "Error al encriptar la contraseña" });

    // Query para insertar un nuevo tutor externo con rol 'tutorExterno'
    const sqlTutor = `
      INSERT INTO tutor_externo (nombre_Tutor, telefono_Tutor, correo_electronico_Tutor, usuario, password, rol, id_alumno) 
      VALUES (?, ?, ?, ?, ?, 'tutorExterno', ?)
    `;

    dbDuale.query(sqlTutor, [nombre_Tutor, telefono_Tutor, correo_electronico_Tutor, usuario, hashedPassword, id_alumno || null], (err, result) => {
      if (err) {
        console.error("Error al insertar tutor externo:", err);
        return res.status(500).json({ error: "Error al registrar tutor externo" });
      }

      res.status(200).json({
        message: "Tutor externo registrado correctamente",
        usuario: usuario,
      });
    });
  });
});
  
  app.post("/registrar-alta", (req, res) => {
    console.log(req.body); // Verifica los datos recibidos
  
    const { puestoTrabajo, area, nombrePuesto, objetivoPuesto, actividadesEtapas, cuatrimestre, asignatura, unidadAprendizaje, resultadoAprendizaje, estudianteAId } = req.body;
  
    // Verificar que se haya enviado el 'estudianteId'
    if (!estudianteAId) {
      return res.status(400).json({ error: "El ID del estudiante es obligatorio." });
    }
  
    // Consulta SQL para insertar los datos en la tabla 'altas'
    const sql = `INSERT INTO altas (puesto_trabajo, area, nombre_puesto, objetivo_puesto, actividades_etapas, cuatrimestre, asignatura, unidad_aprendizaje, resultado_aprendizaje, estudianteA_id) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  
    // Ejecutar la consulta con los datos recibidos
    dbDuale.query(sql, [puestoTrabajo, area, nombrePuesto, objetivoPuesto, actividadesEtapas, cuatrimestre, asignatura, unidadAprendizaje, resultadoAprendizaje, estudianteAId], (err, result) => {
      if (err) {
        console.error("Error al registrar el alta:", err);
        return res.status(500).json({ error: "Error al registrar el alta en la base de datos." });
      } else {
        res.status(201).json({ message: "Alta registrada correctamente." });
      }
    });
  });

  app.get("/tutor_externo/:id/alumno", (req, res) => {
    const tutorId = req.params.id;
  
    const query = `
      SELECT a.id, a.nombre
      FROM tutor_externo te
      INNER JOIN estudiantes a ON te.id_alumno = a.id
      WHERE te.id = ?
    `;
  
    dbDuale.query(query, [tutorId], (err, results) => {
      if (err) {
        console.error("Error al obtener el alumno asignado:", err);
        return res.status(500).json({ error: "Error al obtener el alumno asignado", details: err });
      }
  
      if (results.length === 0) {
        return res.status(404).json({ error: "No se encontró un alumno asignado a este tutor externo" });
      }
  
      res.json(results[0]);
    });
  });

  app.get("/utp_director/:id/alumno", (req, res) => {
    const directorId = req.params.id;
  
    const query = `
      SELECT a.id, a.nombre
      FROM utp_directores utp
      INNER JOIN estudiantes a ON utp.id_alumno = a.id
      WHERE utp.id = ?
    `;
  
    dbDuale.query(query, [directorId], (err, results) => {
      if (err) {
        console.error("Error al obtener el alumno asignado:", err);
        return res.status(500).json({ error: "Error al obtener el alumno asignado", details: err });
      }
  
      if (results.length === 0) {
        return res.status(404).json({ error: "No se encontró un alumno asignado a este tutor interno" });
      }
  
      res.json(results[0]);
    });
  });
  
  app.post("/seguimiento", async (req, res) => {
    try {
      const { tutor_externo_id, utp_director_id, retroalimentacion, comentario } = req.body;
  
      if ((!tutor_externo_id && !utp_director_id) || !retroalimentacion || !comentario) {
        return res.status(400).json({ error: "Faltan datos obligatorios" });
      }
  
      let estudiante_id = null;
  
      // Si es seguimiento del tutor externo
      if (tutor_externo_id) {
        const alumnoQuery = `SELECT id_alumno FROM tutor_externo WHERE id = ?`;
        dbDuale.query(alumnoQuery, [tutor_externo_id], (err, results) => {
          if (err) {
            console.error("Error al buscar alumno asignado:", err);
            return res.status(500).json({ error: "Error al obtener alumno asignado", details: err });
          }
  
          if (results.length === 0 || !results[0].id_alumno) {
            return res.status(404).json({ error: "No se encontró un alumno asignado a este tutor externo" });
          }
  
          estudiante_id = results[0].id_alumno;
  
          const queryExterno = `
            INSERT INTO seguimiento (estudiante_id, tutor_externo_id, retroalimentacion, comentario) 
            VALUES (?, ?, ?, ?)`;
          const valuesExterno = [estudiante_id, tutor_externo_id, retroalimentacion, comentario];
  
          dbDuale.query(queryExterno, valuesExterno, (err) => {
            if (err) {
              console.error("Error en la base de datos (tutor externo):", err); 
              return res.status(500).json({ error: "Error en la base de datos (tutor externo)", details: err });
            }
  
            return res.json({ message: "Seguimiento guardado correctamente" });
          });
        });
  
      } else if (utp_director_id) {
        // Si viene del tutor interno (director)
        const queryInterno = `
          INSERT INTO seguimiento (estudiante_id, utp_director_id, retroalimentacion, comentario) 
          VALUES (?, ?, ?, ?)`;
        const valuesInterno = [req.body.estudiante_id, utp_director_id, retroalimentacion, comentario];
  
        dbDuale.query(queryInterno, valuesInterno, (err) => {
          if (err) {
            console.error("Error en la base de datos (tutor interno):", err); 
            return res.status(500).json({ error: "Error en la base de datos (tutor interno)", details: err });
          }
  
          return res.json({ message: "Seguimiento guardado correctamente" });
        });
      }
  
    } catch (error) {
      console.error("Error del servidor:", error);
      res.status(500).json({ error: "Error del servidor", details: error });
    }
  });
  
app.get("/estudiantes", async (req, res) => {
  try {
    const query = "SELECT id, nombre FROM estudiantes";
    dbDuale.query(query, (err, results) => {
      if (err) {
        console.error("Error en la base de datos:", err);
        return res.status(500).json({ error: "Error en la base de datos" });
      }
      res.json(results);
    });
  } catch (error) {
    console.error("Error del servidor:", error);
    res.status(500).json({ error: "Error del servidor" });
  }
});

app.post("/evaluaciones", (req, res) => {
  const { id_estudiante, id_tutor_interno, id_tutor_externo, portafolio_evidencias, producto } = req.body;

  console.log("Recibido en el servidor:", req.body); // Verifica los datos recibidos

  if (!id_estudiante || (id_tutor_interno === undefined && id_tutor_externo === undefined) || !(portafolio_evidencias || producto)) {
    return res.status(400).json({ message: "Todos los campos son obligatorios" });
  }

  // Si se proporciona un tutor externo (usamos portafolio_evidencias)
  if (id_tutor_externo) {
    const sql =
      "INSERT INTO evaluaciones (id_estudiante, id_tutor_externo, portafolio_evidencias) VALUES (?, ?, ?)";

    dbDuale.query(sql, [id_estudiante, id_tutor_externo, portafolio_evidencias], (err, result) => {
      if (err) {
        console.error("Error al insertar evaluación para tutor externo:", err);
        return res.status(500).json({ message: "Error al guardar la evaluación" });
      }
      res.status(201).json({ message: "Evaluación guardada exitosamente para tutor externo" });
    });
  } 
  // Si se proporciona un tutor interno (usamos producto)
  else if (id_tutor_interno) {
    const sql =
      "INSERT INTO evaluaciones (id_estudiante, id_tutor_interno, producto) VALUES (?, ?, ?)";

    dbDuale.query(sql, [id_estudiante, id_tutor_interno, producto], (err, result) => {
      if (err) {
        console.error("Error al insertar evaluación para tutor interno:", err);
        return res.status(500).json({ message: "Error al guardar la evaluación" });
      }
      res.status(201).json({ message: "Evaluación guardada exitosamente para tutor interno" });
    });
  }
});

app.get('/evaluaciones/:id_estudiante', (req, res) => {
  const { id_estudiante } = req.params;

  const query = `
    SELECT portafolio_evidencias, producto, 
    (COALESCE(portafolio_evidencias, 0) + COALESCE(producto, 0)) / 2 AS evaluacion_final 
    FROM evaluaciones WHERE id_estudiante = ?
  `;

  dbDuale.query(query, [id_estudiante], (err, results) => {
    if (err) {
      console.error("Error en la consulta:", err);
      return res.status(500).json({ error: "Error al obtener las evaluaciones." });
    }
    res.json(results);
  });
});

app.get('/seguimiento/:estudiante_id', (req, res) => {
  const { estudiante_id } = req.params;

  const query = 'SELECT comentario, retroalimentacion FROM seguimiento WHERE estudiante_id = ?';

  dbDuale.query(query, [estudiante_id], (err, results) => {
      if (err) {
          console.error(err);
          res.status(500).json({ message: 'Error del servidor.' });
      } else if (results.length > 0) {
          res.status(200).json(results);
      } else {
          // Devuelve un array vacío si no se encuentran registros
          res.status(200).json([]); // En vez de 404, se devuelve un array vacío
      }
  });
});

// Obtener tutor por id_alumno
app.get('/mostrar-datos/tutor-interno/:idAlumno', (req, res) => {
  const idAlumno = req.params.idAlumno;
  const query = "SELECT nombre, telefono, correoElectronico FROM utp_directores WHERE rol = 'tutorInterno' AND id_alumno = ?";
  dbDuale.query(query, [idAlumno], (error, results) => {
    if (error) {
      console.error('Error al obtener el tutor:', error);
      res.status(500).json({ error: 'Error al obtener el tutor' });
    } else {
      res.json(results[0]); // Solo uno porque es un tutor por alumno
    }
  });
});

app.get("/altas/:estudianteAId", (req, res) => {
  const estudianteAId = req.params.estudianteAId;

  if (!estudianteAId) {
    return res.status(400).json({ error: "El ID del estudiante es obligatorio." });
  }

  const sql = `SELECT puesto_trabajo, area, nombre_puesto, objetivo_puesto, actividades_etapas, cuatrimestre, asignatura, unidad_aprendizaje, resultado_aprendizaje
               FROM altas
               WHERE estudianteA_id = ?`;

  dbDuale.query(sql, [estudianteAId], (err, results) => {
    if (err) {
      console.error("Error al obtener los datos de la alta:", err);
      return res.status(500).json({ error: "Error al obtener los datos de la alta en la base de datos." });
    }

    // Devuelve un array vacío si no hay registros en lugar de 404
    if (results.length === 0) {
      return res.status(200).json([]); // Respuesta vacía en vez de un 404
    }

    res.status(200).json(results);
  });
});

app.post("/registrar-vinculacion", (req, res) => {
  const {
    nombre_empresa, direccion, contacto_nombre, contacto_puesto, correo_electronico, telefono, pagina_web,
    estado_convenio, fecha_inicio, fecha_fin, sector, tamano_empresa, ubicacion
  } = req.body;

  const sectoresPermitidos = [
    "industrial", "automotriz", "tecnológico", "financiero", "comercial", "salud", "educativo", "otro"
  ];

  if (!nombre_empresa || !direccion || !contacto_nombre || !contacto_puesto || !correo_electronico || 
      !estado_convenio || !fecha_inicio || !fecha_fin || !sector || !tamano_empresa || !ubicacion) {
    return res.sendStatus(400);
  }

  if (!sectoresPermitidos.includes(sector)) {
    return res.sendStatus(400);
  }

  const verificarSQL = "SELECT 1 FROM vinculacion WHERE nombre_empresa = ?";
  dbDuale.query(verificarSQL, [nombre_empresa], (err, result) => {
    if (err) {
      console.error("Error al verificar duplicado:", err);
      return res.sendStatus(500);
    }

    if (result.length > 0) {
      return res.sendStatus(409); // 409 Conflict para empresa duplicada
    }

    const sql = `
      INSERT INTO vinculacion (
        nombre_empresa, direccion, contacto_nombre, contacto_puesto, correo_electronico, telefono, pagina_web,
        estado_convenio, fecha_inicio, fecha_fin, sector, tamano_empresa, ubicacion
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    dbDuale.query(sql, [
      nombre_empresa, direccion, contacto_nombre, contacto_puesto, correo_electronico, telefono, pagina_web,
      estado_convenio, fecha_inicio, fecha_fin, sector, tamano_empresa, ubicacion
    ], (err) => {
      if (err) {
        console.error("Error al registrar la vinculación:", err);
        return res.sendStatus(500);
      }
      res.sendStatus(201); // 201 Created
    });
  });
});

// Eliminar estudiante
app.delete("/estudiantes/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM estudiantes WHERE id = ?";
  
  dbDuale.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: "Error al eliminar el estudiante." });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Estudiante no encontrado." });
    }
    res.json({ message: "Estudiante eliminado correctamente." });
  });
});

app.post('/subir_documentos', upload.fields([
  { name: 'acta' },
  { name: 'nombramiento' },
  { name: 'comprobante' },
  { name: 'convenio' },
]), (req, res) => {
  try {
    const { empresaNombre } = req.body;
    const acta = req.files['acta'] ? req.files['acta'][0].path : null;
    const nombramiento = req.files['nombramiento'] ? req.files['nombramiento'][0].path : null;
    const comprobante = req.files['comprobante'] ? req.files['comprobante'][0].path : null;
    const convenio = req.files['convenio'] ? req.files['convenio'][0].path : null;

    if (!acta || !nombramiento || !comprobante || !convenio) {
      return res.status(400).send('Faltan archivos en la solicitud');
    }

    const query = `
      INSERT INTO convenios_documentos (empresa_nombre, acta_constitutiva, nombramiento_representante_legal, comprobante_domiciliario, convenio_documento)
      VALUES (?, ?, ?, ?, ?)
    `;
    const values = [empresaNombre, acta, nombramiento, comprobante, convenio];

    dbDuale.query(query, values, (err, result) => {
      if (err) {
        console.error('Error al subir documentos:', err);
        return res.status(500).send('Error al subir documentos');
      }
      res.status(200).send('Documentos subidos correctamente');
    });
  } catch (err) {
    console.error('Error inesperado:', err);
    res.status(500).send('Error inesperado');
  }
});

app.get('/obtener_empresas', (req, res) => {
  const query = 'SELECT id, empresa_nombre FROM convenios_documentos'; // Selecciona id y nombre de la tabla 'empresas'

  dbDuale.query(query, (err, results) => {
    if (err) {
      console.error('Error al obtener las empresas:', err);
      return res.status(500).send('Error al obtener las empresas');
    }
    res.status(200).json(results); // Devuelve la lista de empresas como respuesta
  });
});

app.get('/descargar_convenio/:empresaNombre', (req, res) => {
  const { empresaNombre } = req.params;
  const filePath = path.join(__dirname, 'uploads', `${empresaNombre}_convenio.pdf`);

  // Crear nueva instancia del PDF
  const doc = new PDFDocument();

  // Crear el archivo en el sistema
  const writeStream = fs.createWriteStream(filePath);
  doc.pipe(writeStream);

  // Agregar contenido al PDF
  doc
    .fontSize(20)
    .text('Convenio de Colaboración', { align: 'center' })
    .moveDown();

  doc
    .fontSize(14)
    .text(`Empresa: ${empresaNombre}`)
    .moveDown();

  doc
    .text('Este convenio certifica que la empresa ha entregado los siguientes documentos:', { align: 'left' })
    .moveDown();

  // Lista de documentos subidos
  const documentos = [
    'Acta Constitutiva',
    'Nombramiento Representante Legal',
    'Comprobante Domiciliario',
    'Convenio Firmado',
  ];

  documentos.forEach((documento, index) => {
    // Asegúrate de que la función esté correctamente estructurada
    doc
      .fontSize(12)
      .text(`${index + 1}. ${documento}`, { indent: 20 });
  });

  doc
    .moveDown()
    .text('_____________________________', { align: 'center' })
    .text('Firma del Representante', { align: 'center' });

  // Finalizar el PDF
  doc.end();

  // Escuchar el evento 'finish' para descargar el archivo
  writeStream.on('finish', () => {
    res.download(filePath, `${empresaNombre}_convenio.pdf`, (err) => {
      if (err) {
        console.error('Error al descargar el convenio:', err);
        res.status(500).send('Error al descargar el convenio');
      }
    });
  });

  writeStream.on('error', (err) => {
    console.error('Error al crear el PDF:', err);
    res.status(500).send('Error al crear el convenio');
  });
});

app.post('/agregar_encuesta', (req, res) => {
  const { nombreEncuesta, descripcion, preguntas } = req.body;

  if (!nombreEncuesta || !preguntas || preguntas.length === 0) {
    return res.status(400).send('Faltan datos para crear la encuesta');
  }

  const queryEncuesta = `
    INSERT INTO encuestas (nombre_encuesta, descripcion)
    VALUES (?, ?)
  `;
  const valuesEncuesta = [nombreEncuesta, descripcion];

  // Insertar la encuesta
  dbDuale.query(queryEncuesta, valuesEncuesta, (err, result) => {
    if (err) {
      console.error('Error al agregar encuesta:', err);
      return res.status(500).send('Error al agregar encuesta');
    }

    const encuestaId = result.insertId;

    // Preparar el query para insertar las preguntas
    const queryPreguntas = `
      INSERT INTO preguntas (id_encuesta, texto_pregunta)
      VALUES ?
    `;

    // Formatear las preguntas para el bulk insert
    const valuesPreguntas = preguntas.map((pregunta) => [encuestaId, pregunta]);

    // Insertar todas las preguntas asociadas a la encuesta
    dbDuale.query(queryPreguntas, [valuesPreguntas], (err) => {
      if (err) {
        console.error('Error al agregar preguntas:', err);
        return res.status(500).send('Error al agregar preguntas');
      }
      res.status(200).send('Encuesta y preguntas agregadas correctamente');
    });
  });
});

app.get('/obtener_alertas', (req, res) => {
  const alertas = [
    { tipo: 'Reinscripción', mensaje: 'La reinscripción inicia el 10 de junio.' },
    { tipo: 'Pago Titulación', mensaje: 'El pago de titulación debe realizarse antes del 30 de julio.' },
    { tipo: 'Servicio Estudiantil', mensaje: 'Solicita los servicios estudiantiles antes del 1 de agosto.' },
    { tipo: 'Evento UTP', mensaje: 'El evento de la UTP será el 15 de mayo.' },
  ];
  res.json(alertas);
});

app.get('/empresas', (req, res) => {
  dbDuale.query('SELECT * FROM vinculacion', (err, results) => {
    if (err) {
      console.error('Error al obtener empresas:', err);
      res.status(500).json({ error: 'Error al obtener empresas' });
    } else {
      res.json(results);
    }
  });
});

app.put('/asignar-estudiante', (req, res) => {
  const { id_empresa, id_estudiante } = req.body;

  if (!id_empresa || !id_estudiante) {
    return res.status(400).json({ error: "Faltan datos" });
  }

  dbDuale.query(
    "UPDATE vinculacion SET id_estudiante = ? WHERE id = ?",
    [id_estudiante, id_empresa],
    (err, result) => {
      if (err) {
        console.error("Error al asignar estudiante:", err);
        return res.status(500).json({ error: "Error al asignar estudiante" });
      }
      res.json({ message: "Estudiante asignado con éxito" });
    }
  );
});

app.post('/upload-carnet/:idEstudiante', uploadCarnet.single('carnet'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No se seleccionó ningún archivo.' });
  }

  const carnetUrl = req.file.path; // URL del archivo subido
  const idEstudiante = req.params.idEstudiante;

  // Actualizar el campo 'carnet' en la base de datos
  const sql = 'UPDATE estudiantes SET carnet = ? WHERE id = ?';
  dbDuale.query(sql, [carnetUrl, idEstudiante], (err, result) => {
    if (err) {
      console.error('Error actualizando el carnet:', err);
      return res.status(500).json({ message: 'Error al actualizar el carnet' });
    }

    res.json({ message: 'Carnet subido y actualizado con éxito', carnetUrl });
  });
});

app.get("/empresaD/:id", (req, res) => {
  const empresaId = req.params.id;
  const sql = "SELECT * FROM vinculacion WHERE id = ?";
  dbDuale.query(sql, [empresaId], (err, result) => {
    if (err) {
      return res.status(500).json({ error: "Error en la consulta" });
    }
    if (result.length === 0) {
      return res.status(404).json({ error: "Empresa no encontrada" });
    }
    res.json(result[0]);
  });
});

// Actualizar datos de una empresa
app.put("/empresa/:id", (req, res) => {
  const { id } = req.params;
  const {
    nombre_empresa, direccion, contacto_nombre, contacto_puesto, correo_electronico, telefono,
    pagina_web, estado_convenio, fecha_inicio, fecha_fin, sector, tamano_empresa, ubicacion,
  } = req.body;

  const sql = `
    UPDATE vinculacion SET 
    nombre_empresa = ?, direccion = ?, contacto_nombre = ?, contacto_puesto = ?, 
    correo_electronico = ?, telefono = ?, pagina_web = ?, estado_convenio = ?, 
    fecha_inicio = ?, fecha_fin = ?, sector = ?, tamano_empresa = ?, ubicacion = ? 
    WHERE id = ?
  `;

  dbDuale.query(
    sql,
    [
      nombre_empresa, direccion, contacto_nombre, contacto_puesto, correo_electronico, telefono,
      pagina_web, estado_convenio, fecha_inicio, fecha_fin, sector, tamano_empresa, ubicacion, id,
    ],
    (err, result) => {
      if (err) {
        res.status(500).json({ error: "Error al actualizar los datos" });
        return;
      }
      res.json({ message: "Empresa actualizada correctamente" });
    }
  );
});

// Ruta para obtener vinculaciones
app.get("/api/vinculaciones", (req, res) => {
  const query = `
    SELECT v.id_estudiante, e.nombre AS nombre_estudiante, v.nombre_empresa 
    FROM vinculacion v 
    JOIN estudiantes e ON v.id_estudiante = e.id;
  `;

  dbDuale.query(query, (error, results) => {
    if (error) {
      console.error("Error en /api/vinculaciones:", error);
      return res.status(500).json({ error: "Error al obtener vinculaciones" });
    }
    res.json(results);
  });
});

// Ruta para obtener información de un estudiante
app.get("/api/estudiantes/:id", (req, res) => {
  const { id } = req.params;
  const query = "SELECT * FROM estudiantes WHERE id = ?";

  dbDuale.query(query, [id], (error, results) => {
    if (error) {
      console.error("Error en /api/estudiantes/:id:", error);
      return res.status(500).json({ error: "Error al obtener datos del estudiante" });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Estudiante no encontrado" });
    }

    res.json(results[0]);
  });
});

// Ruta para obtener las encuestas
app.get('/encuestas', (req, res) => {
  const query = 'SELECT * FROM encuestas';
  
  dbDuale.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Ruta para obtener las preguntas de una encuesta
app.get('/preguntas/:id_encuesta', (req, res) => {
  const { id_encuesta } = req.params;
  const query = 'SELECT * FROM preguntas WHERE id_encuesta = ?';
  
  dbDuale.query(query, [id_encuesta], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Ruta para guardar respuestas
app.post('/respuestas', (req, res) => {
  const { encuestaId, respuestas, idTutor } = req.body;

  // Verificar si el tutor ya respondió la encuesta
  const checkQuery = 'SELECT * FROM respuestas WHERE id_encuesta = ? AND id_tutor = ?';
  dbDuale.query(checkQuery, [encuestaId, idTutor], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length > 0) {
      // Si ya existe una respuesta del tutor para esta encuesta
      return res.status(400).json({ error: 'Este tutor ya ha respondido esta encuesta.' });
    }

    // Si no hay respuestas previas, proceder con la inserción de las nuevas respuestas
    respuestas.forEach((respuesta) => {
      const query = 'INSERT INTO respuestas (id_encuesta, id_tutor, id_pregunta, respuesta) VALUES (?, ?, ?, ?)';
      dbDuale.query(query, [encuestaId, idTutor, respuesta.id_pregunta, respuesta.respuesta], (err) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
      });
    });

    res.json({ message: 'Respuestas guardadas exitosamente' });
  });
});

app.get('/api/respuestas', (req, res) => {
  const { idEncuesta, idTutor } = req.query; // Obtener los parámetros de consulta

  let query = `
    SELECT 
        e.nombre_encuesta,
        e.descripcion,
        r.respuesta,
        r.fecha_creacion AS fecha_respuesta,
        t.nombre_Tutor,
        p.texto_pregunta
    FROM 
        respuestas r
    JOIN 
        preguntas p ON r.id_pregunta = p.id
    JOIN 
        encuestas e ON r.id_encuesta = e.id
    JOIN 
        tutor_externo t ON r.id_tutor = t.id
    WHERE 
        r.id_encuesta = ?
  `;
  
  // Si se proporciona un idTutor, filtramos por tutor
  if (idTutor) {
    query += ' AND r.id_tutor = ?';
  }

  query += ' ORDER BY t.nombre_Tutor, r.fecha_creacion;';

  const queryParams = idTutor ? [idEncuesta, idTutor] : [idEncuesta];

  dbDuale.query(query, queryParams, (err, rows) => {
    if (err) {
      console.error('Error al obtener las respuestas: ' + err.stack);
      return res.status(500).json({ error: 'Error al obtener las respuestas' });
    }

    if (rows.length === 0) {
      return res.status(404).json({ message: 'No se encontraron respuestas para esta encuesta' });
    }

    res.json(rows);
  });
});

app.get('/tutores', (req, res) => {
  dbDuale.query('SELECT * FROM tutor_externo', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener los tutores' });
    }
    res.json(rows);
  });
});

app.get('/api/empresa-vinculada', (req, res) => {
  const { idAlumno } = req.query;

  if (!idAlumno) {
    return res.status(400).json({ error: 'Falta el parámetro idAlumno' });
  }

  const query = `
    SELECT 
      nombre_empresa,
      direccion,
      contacto_nombre,
      contacto_puesto,
      correo_electronico,
      telefono,
      pagina_web,
      estado_convenio,
      fecha_inicio,
      fecha_fin,
      sector,
      tamano_empresa,
      ubicacion
    FROM vinculacion
    WHERE id_estudiante = ?
    LIMIT 1
  `;

  dbDuale.query(query, [idAlumno], (err, results) => {
    if (err) {
      console.error('Error al obtener la empresa vinculada:', err);
      return res.status(500).json({ error: 'Error al consultar la base de datos' });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'No se encontró empresa vinculada para este alumno' });
    }

    res.json(results[0]); // Devuelve todos los campos
  });
});

// Eliminar estudiante por ID
app.delete('/estudiantes/:id', (req, res) => {
  const id = req.params.id;
  dbDuale.query('DELETE FROM estudiantes WHERE id = ?', [id], (err) => {
    if (err) {
      console.error('Error al eliminar estudiante:', err);
      return res.status(500).json({ error: 'No se pudo eliminar el estudiante' });
    }
    res.json({ success: true });
  });
});

// Editar estudiante por ID
app.put('/estudiantes/:id', (req, res) => {
  const id = req.params.id;
  const {
    matricula,  nombre,  fechaNacimiento,  curp,  genero,  division,  programaEstudios,  seguridadSocial,
    status,  cuatrimestre, correoElectronico,  telefono
  } = req.body;

  dbDuale.query(
    `UPDATE estudiantes SET 
      matricula = ?,  nombre = ?,  fechaNacimiento = ?,  curp = ?,  genero = ?,  division = ?, 
      programaEstudios = ?,  seguridadSocial = ?,  status = ?, cuatrimestre = ?,  correoElectronico = ?,  telefono = ? 
    WHERE id = ?`,
    [
      matricula,  nombre,  fechaNacimiento,  curp,  genero, division,  programaEstudios,  seguridadSocial,
      status,  cuatrimestre,  correoElectronico,  telefono,  id
    ],
    (err) => {
      if (err) {
        console.error('Error al editar estudiante:', err);
        return res.status(500).json({ error: 'No se pudo editar el estudiante' });
      }
      res.json({ success: true });
    }
  );
});

// Recuperar contraseña (generar nueva, encriptar y guardar)
app.post('/estudiantes/recuperar/:id', async (req, res) => {
  const id = req.params.id;
  const nuevaContraseña = Math.random().toString(36).slice(-8);
  const hash = await bcrypt.hash(nuevaContraseña, 10);

  dbDuale.query('UPDATE estudiantes SET password = ? WHERE id = ?', [hash, id], (err) => {
    if (err) {
      console.error('Error al recuperar contraseña:', err);
      return res.status(500).json({ error: 'Error al actualizar la contraseña' });
    }
    res.json({ nuevaContraseña }); // La contraseña nueva que puedes enviar por correo o mostrar
  });
});

//  TUTORES INTERNOS

// Obtener todos los tutores internos
app.get('/tutoresInternos', (req, res) => {
  dbDuale.query('SELECT * FROM utp_directores', (err, results) => {
    if (err) return res.status(500).json({ error: 'Error al obtener tutores internos' });
    res.json(results);
  });
});

// Editar tutor interno
app.put('/tutoresInternos/:id', (req, res) => {
  const { nombre, telefono, correoElectronico, id_alumno } = req.body;
  const { id } = req.params;
  dbDuale.query(
    'UPDATE utp_directores SET nombre = ?, telefono = ?, correoElectronico = ?, id_alumno = ? WHERE id = ?',
    [nombre, telefono, correoElectronico, id_alumno, id],
    (err) => {
      if (err) return res.status(500).json({ error: 'Error al actualizar tutor interno' });
      res.json({ success: true });
    }
  );
});

// Eliminar tutor interno
app.delete('/tutoresInternos/:id', (req, res) => {
  const { id } = req.params;
  dbDuale.query('DELETE FROM utp_directores WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ error: 'Error al eliminar tutor interno' });
    res.json({ success: true });
  });
});

// Recuperar contraseña tutor interno
app.put('/tutoresInternos/recuperar/:id', async (req, res) => {
  const { id } = req.params;

  // Generar una nueva contraseña aleatoria
  const nuevaContraseña = Math.random().toString(36).slice(-8);  // Contraseña aleatoria de 8 caracteres
  const hashedPassword = await bcrypt.hash(nuevaContraseña, 10);  // Encriptar la nueva contraseña

  // Actualizar la contraseña en la base de datos
  dbDuale.query(
    'UPDATE utp_directores SET password = ? WHERE id = ?',
    [hashedPassword, id],
    (err) => {
      if (err) {
        console.error('Error al recuperar contraseña:', err);
        return res.status(500).json({ error: 'Error al actualizar la contraseña' });
      }
      // Responder con la nueva contraseña (para enviarla por correo o mostrar)
      res.json({ nuevaContraseña });  // Devolver la contraseña nueva en texto claro
    }
  );
});

// TUTORES EXTERNOS

// Obtener todos los tutores externos
app.get('/tutoresExternos', (req, res) => {
  dbDuale.query('SELECT * FROM tutor_externo', (err, results) => {
    if (err) return res.status(500).json({ error: 'Error al obtener tutores externos' });
    res.json(results);
  });
});

// Editar tutor externo
app.put('/tutoresExternos/:id', (req, res) => {
  const { nombre_Tutor, telefono_Tutor, correo_electronico_Tutor, id_alumno } = req.body;
  const { id } = req.params;
  dbDuale.query(
    'UPDATE tutor_externo SET nombre_Tutor = ?, telefono_Tutor = ?, correo_electronico_Tutor = ?, id_alumno = ? WHERE id = ?',
    [nombre_Tutor, telefono_Tutor, correo_electronico_Tutor, id_alumno, id],
    (err) => {
      if (err) return res.status(500).json({ error: 'Error al actualizar tutor externo' });
      res.json({ success: true });
    }
  );
});

// Eliminar tutor externo
app.delete('/tutoresExternos/:id', (req, res) => {
  const { id } = req.params;
  dbDuale.query('DELETE FROM tutor_externo WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ error: 'Error al eliminar tutor externo' });
    res.json({ success: true });
  });
});

// Recuperar contraseña tutor externo
app.put('/tutoresExternos/recuperar/:id', async (req, res) => {
  const { id } = req.params;

  // Generar una nueva contraseña aleatoria
  const nuevaContraseña = Math.random().toString(36).slice(-8);  // Contraseña aleatoria de 8 caracteres
  const hashedPassword = await bcrypt.hash(nuevaContraseña, 10);  // Encriptar la nueva contraseña

  // Actualizar la contraseña en la base de datos
  dbDuale.query(
    'UPDATE tutor_externo SET password = ? WHERE id = ?',
    [hashedPassword, id],
    (err) => {
      if (err) {
        console.error('Error al recuperar contraseña:', err);
        return res.status(500).json({ error: 'Error al actualizar la contraseña' });
      }
      // Responder con la nueva contraseña (para enviarla por correo o mostrar)
      res.json({ nuevaContraseña });  // Devolver la contraseña nueva en texto claro
    }
  );
});


// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});

app.get('/', (req, res) => {
  res.send('Bienvenido a Dual-CRUD API');
});
