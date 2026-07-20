const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a MongoDB Atlas
// Prioriza la variable de entorno, si no existe usa la cadena directa
const mongoURI = process.env.MONGODB_URI || "mongodb+srv://dracko:saavedra12.@cluster0.uuia5ow.mongodb.net/Escuela?retryWrites=true&w=majority";

mongoose.connect(mongoURI)
  .then(() => console.log("✅ Conectado a MongoDB Atlas"))
  .catch(err => console.error("❌ Error al conectar a MongoDB Atlas:", err));

// Esquema de datos único y compatible con el Reloj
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

// RUTA RAIZ: Para que la app sepa que el servidor está vivo
app.get('/', (req, res) => res.send('🚀 Servidor de Sensores Activo y Corriendo'));

// RUTA 1: Para un solo objeto
app.post('/api/sensors', async (req, res) => {
    try {
        const data = new Sensor(req.body);
        await data.save();
        res.status(201).json({ status: 'ok', message: 'Guardado individual' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
});

// RUTA 2: Para listas (Batch) - Es la que usa tu app por defecto
app.post('/api/sensors/batch', async (req, res) => {
    try {
        const readings = Array.isArray(req.body) ? req.body : [req.body];
        await Sensor.insertMany(readings);
        console.log(`✅ Guardados ${readings.length} registros`);
        res.status(201).json({ status: 'ok', count: readings.length });
    } catch (error) {
        console.error("❌ Error en batch:", error);
        res.status(500).json({ status: 'error', message: error.message });
    }
});

// Render usa el puerto que le asigne el sistema o el 10000 por defecto
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`🚀 Servidor corriendo en puerto ${PORT}`));