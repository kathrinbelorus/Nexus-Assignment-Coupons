const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { resellerAuth } = require('../middleware/auth');

// All routes in this file require valid Bearer token
router.use(resellerAuth);

// GET /api/v1/products — all unsold products (no cost/margin/value exposed)
router.get('/products', productController.getAvailableProducts.bind(productController));

// GET /api/v1/products/:productId — single product
router.get('/products/:productId', productController.getProductById.bind(productController));

// POST /api/v1/products/:productId/purchase — buy product
router.post('/products/:productId/purchase', productController.resellerPurchase.bind(productController));

module.exports = router;
