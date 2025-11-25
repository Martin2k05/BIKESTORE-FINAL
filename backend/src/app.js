// app.js - DEJA SOLO ESTO:
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../../frontend')));

// Rutas API
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/products'));
app.use('/api/sales', require('./routes/sales'));

// Ruta de prueba
app.get('/api/test', (req, res) => {
    res.json({ message: '✅ Backend funcionando correctamente' });
});

module.exports = app;