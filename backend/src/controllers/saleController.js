const { Sale, Product } = require('../models/index');

const saleController = {
    async createSale(req, res) {
        try {
            const { direccion, metodo_pago, items } = req.body;
            const userId = req.user.id;

            // Validar que hay items
            if (!items || items.length === 0) {
                return res.status(400).json({ error: 'No hay productos en la venta' });
            }

            // Calcular total y verificar stock
            let total = 0;
            const itemsWithPrices = [];

            for (const item of items) {
                const product = await Product.findById(item.id_producto);
                if (!product) {
                    return res.status(404).json({ error: `Producto ${item.id_producto} no encontrado` });
                }

                // Verificar stock
                if (product.stock < item.cantidad) {
                    return res.status(400).json({ 
                        error: `Stock insuficiente para ${product.nombre_producto}. Disponible: ${product.stock}` 
                    });
                }

                const itemTotal = product.precio_producto * item.cantidad;
                total += itemTotal;

                itemsWithPrices.push({
                    id_producto: item.id_producto,
                    cantidad: item.cantidad,
                    precio_unitario: product.precio_producto
                });
            }

            // Crear venta
            const ventaId = await Sale.create({
                id_usuario: userId,
                direccion,
                metodo_pago,
                total,
                items: itemsWithPrices
            });

            res.status(201).json({ 
                message: 'Venta realizada exitosamente',
                ventaId,
                total 
            });
        } catch (error) {
            console.error('Error procesando venta:', error);
            res.status(500).json({ error: 'Error procesando la venta' });
        }
    },

    async getSalesByUser(req, res) {
        try {
            const userId = req.user.id;
            const pool = require('../config/database');
            
            const [ventas] = await pool.execute(
                `SELECT v.*, dv.cantidad, p.nombre_producto, p.precio_producto 
                 FROM ventas v
                 JOIN detalle_ventas dv ON v.id_venta = dv.id_venta
                 JOIN productos p ON dv.id_producto = p.id_producto
                 WHERE v.id_usuario = ?
                 ORDER BY v.fecha DESC`,
                [userId]
            );

            res.json(ventas);
        } catch (error) {
            console.error('Error obteniendo ventas:', error);
            res.status(500).json({ error: 'Error obteniendo historial de ventas' });
        }
    }
};

module.exports = saleController;