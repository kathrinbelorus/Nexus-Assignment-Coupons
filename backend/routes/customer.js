const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// GET  /api/customer/products           — all unsold products (no auth)
router.get('/products', productController.getAvailableProducts.bind(productController));

// POST /api/customer/products/:id/purchase — buy at minimum_sell_price (no auth)
router.post('/products/:id/purchase', productController.customerPurchase.bind(productController));

module.exports = router;
