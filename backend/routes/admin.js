const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { adminAuth } = require('../middleware/auth');

// POST /api/admin/login — authenticate admin (NO JWT required)
router.post('/login', productController.adminLogin.bind(productController));

// All routes below require a valid admin JWT
router.use(adminAuth);

// GET  /api/admin/products       — all products with full data (cost/margin/value visible)
router.get('/products', productController.adminGetAll.bind(productController));

// POST /api/admin/products       — create new product
router.post('/products', productController.adminCreate.bind(productController));

// PUT  /api/admin/products/:id   — update product
router.put('/products/:id', productController.adminUpdate.bind(productController));

// DELETE /api/admin/products/:id — delete product
router.delete('/products/:id', productController.adminDelete.bind(productController));

module.exports = router;
