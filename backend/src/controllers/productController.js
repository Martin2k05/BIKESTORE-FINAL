const { Product } = require('../models');

const productController = {
    async getProducts(req, res) {
        try {
            const { categoria } = req.query;
            const products = await Product.findAll(categoria);
            res.json(products);
        } catch (error) {
            console.error('Error obteniendo productos:', error);
            res.status(500).json({ error: 'Error obteniendo productos' });
        }
    },

    async getProductById(req, res) {
        try {
            const { id } = req.params;
            const product = await Product.findById(id);
            
            if (!product) {
                return res.status(404).json({ error: 'Producto no encontrado' });
            }
            
            res.json(product);
        } catch (error) {
            console.error('Error obteniendo producto:', error);
            res.status(500).json({ error: 'Error obteniendo producto' });
        }
    }
};

module.exports = productController;