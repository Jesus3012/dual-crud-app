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
        return res.status(500).json({ error: 'Error al buscar estudiante' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Estudiante no encontrado' });
      }
  
      res.json(results[0]);
    });
  });
// Registrar estudiante en la base de datos duale
app.post('/registrar-estudiante-duale', (req, res) => {
    const {
      matricula, nombre, fecha_nacimiento, curp, genero, division,
      programa_estudios, seguridad_social, status, cuatrimestre, correo_electronico, telefono
    } = req.body;
  
    // Verificar si la matrícula ya existe en la base de datos duale
    dbDuale.query('SELECT * FROM estudiantes WHERE matricula = ?', [matricula], (err, results) => {
      if (err) {
        console.error('Error al verificar matrícula:', err);
        return res.status(500).json({ error: 'Error al verificar matrícula' });
      }
  
      if (results.length > 0) {
        // Si la matrícula ya existe, enviar un mensaje de error
        return res.status(400).json({ error: 'Matrícula duplicada. Ya existe un estudiante con esta matrícula.' });
      }
  
      // Si la matrícula no existe, insertar el estudiante en la base de datos duale
      dbDuale.query(
        'INSERT INTO estudiantes (matricula, nombre, fechaNacimiento, curp, genero, division, programaEstudios, seguridadSocial, status, cuatrimestre, correoElectronico, telefono) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [matricula, nombre, fecha_nacimiento, curp, genero, division, programa_estudios, seguridad_social, status, cuatrimestre, correo_electronico, telefono],
        (err) => {
          if (err) {
            console.error('Error al insertar estudiante en la base de datos duale:', err);
            return res.status(500).json({ error: 'Error al registrar estudiante en la base de datos duale' });
          }
  
          res.json({ message: 'Estudiante registrado en la base de datos duale' });
        }
      );
    });
  });

  // Registrar estudiante manualmente en duale
app.post('/registrar-estudiante-manual', (req, res) => {
  const {
      matricula, nombre, fecha_nacimiento, curp, genero, division,
      programa_estudios, seguridad_social, status, cuatrimestre, correoElectronico, telefono
  } = req.body;

  // Verificar si la matrícula ya existe en duale
  dbDuale.query('SELECT * FROM estudiantes WHERE matricula = ?', [matricula], (err, results) => {
      if (err) {
          console.error('Error al verificar matrícula:', err);
          return res.status(500).json({ error: 'Error al verificar matrícula' });
      }

      if (results.length > 0) {
          return res.status(400).json({ error: 'Matrícula duplicada. Ya existe un estudiante con esta matrícula.' });
      }

      // Insertar el estudiante en duale manualmente
      dbDuale.query(
          'INSERT INTO estudiantes (matricula, nombre, fechaNacimiento, curp, genero, division, programaEstudios, seguridadSocial, status, cuatrimestre, correoElectronico, telefono) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [matricula, nombre, fecha_nacimiento, curp, genero, division, programa_estudios, seguridad_social, status, cuatrimestre, correoElectronico, telefono],
          (err) => {
              if (err) {
                  console.error('Error al insertar estudiante:', err);
                  return res.status(500).json({ error: 'Error al registrar estudiante manualmente' });
              }

              res.json({ message: 'Estudiante registrado manualmente en la base de datos duale' });
          }
      );
  });
});
  
  app.post('/registrar-tutor-interno', (req, res) => {
    console.log('Datos recibidos en el servidor:', req.body); // Verificar datos entrantes
  
    const { nombre, id, telefono, correoElectronico } = req.body; // id en lugar de idDirector
  
    if (!nombre || !id || !telefono || !correoElectronico) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }
  
    dbDuale.query(
      'INSERT INTO utp_directores (id, nombre, telefono, correoElectronico) VALUES (?, ?, ?, ?)',
      [id, nombre, telefono, correoElectronico],  // Cambiado id en lugar de idDirector
      (err, results) => {
        if (err) {
          console.error('Error al insertar tutor interno:', err);
          return res.status(500).json({ error: 'Error al insertar tutor interno' });
        }
        res.json({ message: 'Tutor interno registrado exitosamente' });
      }
    );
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
  const { nombre_empresa, direccion, contacto_nombre, contacto_puesto, correo_electronico, telefono, pagina_web 
  } = req.body;

  dbDuale.query(
    'INSERT INTO vinculacion (nombre_empresa, direccion, contacto_nombre, contacto_puesto, correo_electronico, telefono, pagina_web) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [nombre_empresa, direccion, contacto_nombre, contacto_puesto, correo_electronico, telefono, pagina_web],
    (err) => {
      if (err) {
        console.error('Error al insertar empresa:', err);
        res.status(500).json({ error: 'Error al insertar empresa en vinculacion' });
      } else {
        res.json({ message: 'Empresa subida correctamente' });
      }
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

  dbDuale.query('SELECT * FROM usuarios WHERE usuario = ?', [usuario], async (err, results) => {
    if (err) {
      console.error('Error en la consulta:', err);
      return res.status(500).json({ error: 'Error del servidor' });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    const user = results[0];

    // Comparar la contraseña proporcionada con la encriptada en la base de datos
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    // Generar el token JWT
    const token = jwt.sign({ id: user.id, role: user.rol }, SECRET_KEY, { expiresIn: '1h' });

    res.json({ token, role: user.rol });
  });
});

app.post("/tutores-externos", (req, res) => {
  const { nombre_Tutor, telefono_Tutor, correo_electronico_Tutor } = req.body;
  const sql = "INSERT INTO tutor_externo (nombre_Tutor, telefono_Tutor, correo_electronico_Tutor) VALUES (?, ?, ?)";
  
  dbDuale.query(sql, [nombre_Tutor, telefono_Tutor, correo_electronico_Tutor], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ message: "Tutor externo agregado correctamente" });
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});

app.get('/', (req, res) => {
  res.send('Bienvenido a Dual-CRUD API');
});
