const pool = require('./../config/database');

// Modelo de Usuarios (según tu tabla usuarios)
const User = {
    async create(userData) {
        const { nombre, apellido, cedula, telefono, correo, contraseña } = userData;
        const [result] = await pool.execute(
            'INSERT INTO usuarios (nombre, apellido, cedula, telefono, correo, contraseña) VALUES (?, ?, ?, ?, ?, ?)',
            [nombre, apellido, cedula, telefono, correo, contraseña]
        );
        return result;
    },

    async findByEmail(correo) {
        const [rows] = await pool.execute(
            'SELECT * FROM usuarios WHERE correo = ?',
            [correo]
        );
        return rows[0];
    },

    async findById(id) {
        const [rows] = await pool.execute(
            'SELECT id_usuario, nombre, apellido, correo, rol FROM usuarios WHERE id_usuario = ?',
            [id]
        );
        return rows[0];
    }
};

// Modelo de Productos (según tu tabla productos)
const Product = {
    async findAll(categoria = null) {
        let query = 'SELECT * FROM productos';
        let params = [];
        
        if (categoria) {
            query += ' WHERE nombre_categoria = ?';
            params.push(categoria);
        }
        
        const [rows] = await pool.execute(query, params);
        return rows;
    },

    async findById(id) {
        const [rows] = await pool.execute(
            'SELECT * FROM productos WHERE id_producto = ?',
            [id]
        );
        return rows[0];
    },

    async updateStock(id, cantidad) {
        const [result] = await pool.execute(
            'UPDATE productos SET salidas = salidas + ? WHERE id_producto = ?',
            [cantidad, id]
        );
        return result;
    }
};

// Modelo de Ventas (según tu tabla ventas)
const Sale = {
    async create(saleData) {
        const { id_cliente, direccion, metodo_pago, total, items } = saleData;
        
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            // 1. Crear la venta (usa id_cliente según tu tabla)
            const [saleResult] = await connection.execute(
                'INSERT INTO ventas (id_cliente, fecha, direccion, metodo_pago, total) VALUES (?, CURDATE(), ?, ?, ?)',
                [id_cliente, direccion, metodo_pago, total]
            );

            const ventaId = saleResult.insertId;

            // 2. Crear detalles de venta y actualizar stock
            for (const item of items) {
                await connection.execute(
                    'INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
                    [ventaId, item.id_producto, item.cantidad, item.precio_unitario]
                );

                // Actualizar stock
                await connection.execute(
                    'UPDATE productos SET salidas = salidas + ? WHERE id_producto = ?',
                    [item.cantidad, item.id_producto]
                );
            }

            await connection.commit();
            return ventaId;

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
};

module.exports = { User, Product, Sale };