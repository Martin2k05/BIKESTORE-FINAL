const express = require('express');
const saleController = require('../controllers/saleController');
const { authenticateToken } = require('../middlewares/auth');
const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

router.post('/create', saleController.createSale);
router.get('/my-orders', saleController.getSalesByUser);

module.exports = router;