const express = require('express');
const mysql = require('mysql2');
const cors = require('cors'); // Importa CORS

const app = express();
const PORT = 3000;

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
      'SELECT * FROM p_vinculacion WHERE Nombre_empresa = ?',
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
    const { Nombre_empresa, Telefono, Nombre_contacto, Telefono_contacto, Correo_electronico_Con } = req.body;
  
    dbDuale.query(
      'INSERT INTO vinculacion (Nombre_empresa, Telefono, Nombre_contacto, Telefono_contacto, Correo_electronico_Con) VALUES (?, ?, ?, ?, ?)',
      [Nombre_empresa, Telefono, Nombre_contacto, Telefono_contacto, Correo_electronico_Con],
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
// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});

app.get('/', (req, res) => {
  res.send('Bienvenido a Dual-CRUD API');
});
