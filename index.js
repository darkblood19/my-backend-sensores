const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a MongoDB Atlas
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Conectado a MongoDB Atlas'))
  .catch(err => console.error('❌ Error de conexión:', err));

// Modelo de datos compatible con el Reloj
const sensorSchema = new mongoose.Schema({
  timestamp: Number,
  heartRate: Number,
  accelerometer: { x: Number, y: Number, z: Number },
  gyroscope: { x: Number, y: Number, z: Number },
  deviceId: String,
  watchName: String,
  battery: Number
});

const Sensor = mongoose.model('Sensor', sensorSchema);

// RUTA 1: Para un solo objeto
app.post('/api/sensors', async (req, res) => {
  try {
    const data = new Sensor(req.body);
    await data.save();
    res.status(201).json({ status: 'ok', message: 'Guardado' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// RUTA 2: Para listas (Batch) - La que usa tu app actualmente
app.post('/api/sensors/batch', async (req, res) => {
  try {
    const readings = Array.isArray(req.body) ? req.body : [req.body];
    await Sensor.insertMany(readings);
    res.status(201).json({ status: 'ok', count: readings.length });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

app.get('/', (req, res) => res.send('Servidor de Sensores Activo 🚀'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));