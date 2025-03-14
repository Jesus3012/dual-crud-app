const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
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
});

// Conexión a la nueva base de datos VINCULACION
const dbVinculacion = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'vinculacion_bd'
});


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


  app.post('/registrar-manualmente-duale', (req, res) => {
    const {
        matricula, nombre, fecha_nacimiento, curp, genero, division,
        programa_estudios, seguridad_social, status, cuatrimestre, 
        correo_electronico, telefono
    } = req.body;

    // Verificar si la matrícula ya existe en la base de datos Duale
    dbDuale.query(
        'SELECT COUNT(*) AS count FROM estudiantes WHERE matricula = ?', 
        [matricula], 
        (err, results) => {
            if (err) {
                console.error('Error al verificar matrícula:', err);
                return res.status(500).json({ error: 'Error al verificar matrícula en la base de datos duale' });
            }

            if (results[0].count > 0) {
                return res.status(400).json({ error: 'Matrícula duplicada. Ya existe un estudiante con esta matrícula en la base de datos.' });
            }

            // Si no existe, insertar el estudiante
            dbDuale.query(
                `INSERT INTO estudiantes 
                (matricula, nombre, fechaNacimiento, curp, genero, division, 
                programaEstudios, seguridadSocial, status, cuatrimestre, 
                correoElectronico, telefono) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [matricula, nombre, fecha_nacimiento, curp, genero, division, 
                programa_estudios, seguridad_social, status, cuatrimestre, 
                correo_electronico, telefono],
                (insertErr) => {
                    if (insertErr) {
                        console.error('Error al insertar estudiante en la base de datos duale:', insertErr);
                        return res.status(500).json({ error: 'Error al registrar estudiante en la base de datos duale' });
                    }

                    res.json({ message: 'Estudiante registrado en la base de datos duale' });
                }
            );
        }
    );
});
  
  app.post('/registrar-estudiante-duale', async (req, res) => {
    try {
      const {
        matricula, nombre, fechaNacimiento, curp, genero, division,
        programaEstudios, seguridadSocial, status, cuatrimestre,
        correoElectronico, telefono
      } = req.body;
  
      // Verificar que ningún campo obligatorio esté vacío
      if (!matricula || !nombre || !fechaNacimiento || !curp || !genero || !division || 
          !programaEstudios || !seguridadSocial || !status || !correoElectronico || !telefono) {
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
  
      // Insertar el nuevo estudiante
      await dbDuale.promise().query(
        'INSERT INTO estudiantes (matricula, nombre, fechaNacimiento, curp, genero, division, programaEstudios, seguridadSocial, status, cuatrimestre, correoElectronico, telefono) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [matricula, nombre, fechaNacimiento, curp, genero, division, programaEstudios, seguridadSocial, status, cuatrimestreNum, correoElectronico, telefono]
      );
  
      res.json({ message: 'Estudiante registrado exitosamente en la base de datos duale' });
  
    } catch (error) {
      console.error('Error al registrar estudiante:', error);
      res.status(500).json({ error: 'Error al registrar estudiante en la base de datos duale' });
    }
  });
  
app.post('/registrar-tutor-interno', async (req, res) => {
  console.log('Datos recibidos en el servidor:', req.body); // Verificar datos entrantes

  const { nombre, telefono, correoElectronico, usuario, password } = req.body;

  if (!nombre || !telefono || !correoElectronico || !usuario || !password) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  try {
    // Encriptar la contraseña antes de insertarla
    const hashedPassword = await bcrypt.hash(password, 10);

    dbDuale.query(
      'INSERT INTO utp_directores (nombre, telefono, correoElectronico, usuario, password, rol) VALUES ( ?, ?, ?, ?, ?, ?)',
      [nombre, telefono, correoElectronico, usuario, hashedPassword, 'tutorInterno'],
      (err, results) => {
        if (err) {
          console.error('Error al insertar tutor interno:', err);
          return res.status(500).json({ error: 'Error al insertar tutor interno' });
        }
        res.json({ message: 'Tutor interno registrado exitosamente' });
      }
    );
  } catch (error) {
    console.error('Error en el servidor:', error);
    res.status(500).json({ error: 'Error en el servidor' });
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

                // Si no está en ninguna tabla
                return res.status(401).json({ error: 'Usuario no encontrado' });
            });
        });
    });
});

  
  app.post("/tutores-externos", (req, res) => {
    const { nombre_Tutor, telefono_Tutor, correo_electronico_Tutor, usuario, password } = req.body;
  
    // Encriptar la contraseña antes de guardarla
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) return res.status(500).json({ error: "Error al encriptar la contraseña" });
  
      // Query para insertar un nuevo tutor externo con rol por defecto 'tutorExterno'
      const sqlTutor = `
        INSERT INTO tutor_externo (nombre_Tutor, telefono_Tutor, correo_electronico_Tutor, usuario, password, rol) 
        VALUES (?, ?, ?, ?, ?, 'tutorExterno')
      `;
  
      dbDuale.query(sqlTutor, [nombre_Tutor, telefono_Tutor, correo_electronico_Tutor, usuario, hashedPassword], (err, result) => {
        if (err) {
          console.error("Error al insertar tutor externo:", err);
          return res.status(500).json({ error: "Error al registrar tutor externo" });
        }
  
        // Respuesta exitosa, enviamos el usuario creado
        res.status(200).json({
          message: "Tutor externo registrado correctamente",
          usuario: usuario,
        });
      });
    });
  });
  
  

// alta tutor interno
app.post("/registrar-alta", (req, res) => {
  const { puestoTrabajo, area, nombrePuesto, objetivoPuesto, actividadesEtapas, cuatrimestre, asignatura, unidadAprendizaje, resultadoAprendizaje } = req.body;

  const sql = `INSERT INTO altas (puesto_trabajo, area, nombre_puesto, objetivo_puesto, actividades_etapas, cuatrimestre, asignatura, unidad_aprendizaje, resultado_aprendizaje)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  dbDuale.query(sql, [puestoTrabajo, area, nombrePuesto, objetivoPuesto, actividadesEtapas, cuatrimestre, asignatura, unidadAprendizaje, resultadoAprendizaje], (err, result) => {
    if (err) {
      console.error("Error al registrar el alta:", err);
      res.status(500).json({ error: "Error al registrar el alta en la base de datos." });
    } else {
      res.json({ message: "Alta registrada correctamente." });
    }
  });
});

app.post("/seguimiento", async (req, res) => {
  try {
    const { estudiante_id, tutor_externo_id, utp_director_id, retroalimentacion, comentario } = req.body;

    if (!estudiante_id || !retroalimentacion || !comentario) {
      return res.status(400).json({ error: "Faltan datos obligatorios" });
    }

    // Insertar seguimiento con tutor externo si existe
    if (tutor_externo_id) {
      const queryExterno = `
        INSERT INTO seguimiento (estudiante_id, tutor_externo_id, retroalimentacion, comentario) 
        VALUES (?, ?, ?, ?)`;
      const valuesExterno = [estudiante_id, tutor_externo_id, retroalimentacion, comentario];

      dbDuale.query(queryExterno, valuesExterno, (err) => {
        if (err) {
          console.error("Error en la base de datos (tutor externo):", err); 
          return res.status(500).json({ error: "Error en la base de datos (tutor externo)", details: err });
        }
      });
    }

    // Insertar seguimiento con tutor interno si existe
    if (utp_director_id) {
      const queryInterno = `
        INSERT INTO seguimiento (estudiante_id, utp_director_id, retroalimentacion, comentario) 
        VALUES (?, ?, ?, ?)`;
      const valuesInterno = [estudiante_id, utp_director_id, retroalimentacion, comentario];

      dbDuale.query(queryInterno, valuesInterno, (err) => {
        if (err) {
          console.error("Error en la base de datos (tutor interno):", err); 
          return res.status(500).json({ error: "Error en la base de datos (tutor interno)", details: err });
        }
      });
    }

    res.json({ message: "Seguimiento guardado correctamente" });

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




// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});

app.get('/', (req, res) => {
  res.send('Bienvenido a Dual-CRUD API');
});
