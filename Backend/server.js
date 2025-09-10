const express = require('express');
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Configura Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configura Multer para subir imágenes a Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'piezas',
    format: async (req, file) => 'jpg',
    public_id: (req, file) => `${Date.now()}-${file.originalname}`,
  },
});
const upload = multer({ storage: storage , limits: { files: 10 } });

// Middlewares
app.use(express.json());
app.use(cors());

// Conexión a la base de datos
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('Conectado a la base de datos MongoDB'))
.catch(err => console.error('Error de conexión a la base de datos', err));

// Definición del modelo de datos de la pieza
const piezaSchema = new mongoose.Schema({
  numero_de_control: String,
  nombre: String,
  materia_prima: String,
  cultura: String,
  procedencia: String,
  ubicacion: String,
  observaciones: String,
  url_imagen: String
});
const Pieza = mongoose.model('Pieza', piezaSchema);

// Rutas de la API

// Ruta para registrar una nueva pieza
app.post('/api/piezas', upload.array('nuevasImagenes', 10), async (req, res) => {
  try {
    const { numero_de_control, nombre, materia_prima, cultura, procedencia, ubicacion, observaciones } = req.body;
    const url_imagen = req.file ? req.file.path : null;

    const nuevaPieza = new Pieza({
      numero_de_control,
      nombre,
      materia_prima,
      cultura,
      procedencia,
      ubicacion,
      observaciones,
      url_imagen
    });

    await nuevaPieza.save();
    res.status(201).json(nuevaPieza);
  } catch (error) {
    res.status(500).json({ error: 'Error al registrar la pieza', details: error.message });
  }
});

// Ruta para obtener todas las piezas
app.get('/api/piezas', async (req, res) => {
  try {
    const piezas = await Pieza.find();
    res.status(200).json(piezas);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener las piezas', details: error.message });
  }
});
//rutra para eliminar una pieza por id
app.delete('/api/piezas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const piezaEliminada = await Pieza.findByIdAndDelete(id);
    if (!piezaEliminada) {
      return res.status(404).json({ error: 'Pieza no encontrada' });
    }
    res.status(200).json({ message: 'Pieza eliminada con éxito' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar la pieza', details: error.message });
  }
});

//ruta para actualizar una pieza por id
app.put('/api/piezas/:id', upload.single('imagen'), async (req, res) => {
  try {
    const { id } = req.params;
    const { numero_de_control, nombre, materia_prima, cultura, procedencia, ubicacion, observaciones } = req.body;
    const url_imagen = req.file ? req.file.path : null;

    const piezaActualizada = await Pieza.findByIdAndUpdate(id, {
      numero_de_control,
      nombre,
      materia_prima,
      cultura,
      procedencia,
      ubicacion,
      observaciones,
      ...(url_imagen && { url_imagen })
    }, { new: true });

    if (!piezaActualizada) {
      return res.status(404).json({ error: 'Pieza no encontrada' });
    }

    res.status(200).json(piezaActualizada);
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar la pieza', details: error.message });
  }
});
// Inicia el servidor
app.listen(port, () => {
  console.log(`Servidor escuchando en http://localhost:${port}`);
});