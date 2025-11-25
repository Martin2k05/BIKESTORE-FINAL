const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const authController = {
    async register(req, res) {
        try {
            const { nombre, apellido, cedula, telefono, correo, contraseña } = req.body;

            // Verificar si el usuario ya existe
            const existingUser = await User.findByEmail(correo);
            if (existingUser) {
                return res.status(400).json({ error: 'El usuario ya existe' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(contraseña, 10);

            // Crear usuario
            await User.create({ 
                nombre, 
                apellido, 
                cedula, 
                telefono, 
                correo, 
                contraseña: hashedPassword 
            });

            res.status(201).json({ message: 'Usuario registrado exitosamente' });
        } catch (error) {
            console.error('Error en registro:', error);
            res.status(500).json({ error: 'Error en el servidor' });
        }
    },

    async login(req, res) {
        try {
            const { correo, contraseña } = req.body;

            // Buscar usuario
            const user = await User.findByEmail(correo);
            if (!user) {
                return res.status(400).json({ error: 'Credenciales inválidas' });
            }

            // Verificar password
            const validPassword = await bcrypt.compare(contraseña, user.contraseña);
            if (!validPassword) {
                return res.status(400).json({ error: 'Credenciales inválidas' });
            }

            // Generar token
            const token = jwt.sign(
                { 
                    id: user.id_usuario, 
                    correo: user.correo,
                    rol: user.rol 
                },
                process.env.JWT_SECRET || 'fallback_secret',
                { expiresIn: '24h' }
            );

            res.json({
                token,
                user: {
                    id: user.id_usuario,
                    nombre: user.nombre,
                    apellido: user.apellido,
                    correo: user.correo,
                    rol: user.rol
                }
            });
        } catch (error) {
            console.error('Error en login:', error);
            res.status(500).json({ error: 'Error en el servidor' });
        }
    }
};

module.exports = authController;