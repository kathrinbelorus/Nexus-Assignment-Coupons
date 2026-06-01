const productService = require('../services/productService');

class ProductController {
  /** Format and send a service error as a JSON response */
  _sendError(res, err) {
    const statusCode = err.statusCode || 500;
    const error_code = err.error_code || 'INTERNAL_ERROR';
    console.error(`[${error_code}]`, err.message);
    return res.status(statusCode).json({ error_code, message: err.message });
  }

  // ---- Public / Reseller ----

  async getAvailableProducts(req, res) {
    try {
      const products = await productService.getAvailableProducts();
      res.status(200).json(products);
    } catch (err) { this._sendError(res, err); }
  }

  async getProductById(req, res) {
    try {
      const product = await productService.getProductById(req.params.productId);
      res.status(200).json(product);
    } catch (err) { this._sendError(res, err); }
  }

  async resellerPurchase(req, res) {
    try {
      const result = await productService.resellerPurchase(
        req.params.productId,
        req.body.reseller_price
      );
      res.status(200).json(result);
    } catch (err) { this._sendError(res, err); }
  }

  // ---- Customer ----

  async customerPurchase(req, res) {
    try {
      const result = await productService.customerPurchase(req.params.id);
      res.status(200).json(result);
    } catch (err) { this._sendError(res, err); }
  }

  // ---- Admin ----

  async adminLogin(req, res) {
    try {
      const result = await productService.adminLogin(req.body.password);
      res.status(200).json(result);
    } catch (err) { this._sendError(res, err); }
  }

  async adminGetAll(req, res) {
    try {
      const products = await productService.adminGetAll();
      res.status(200).json(products);
    } catch (err) { this._sendError(res, err); }
  }

  async adminCreate(req, res) {
    try {
      const product = await productService.adminCreate(req.body);
      res.status(201).json(product);
    } catch (err) { this._sendError(res, err); }
  }

  async adminUpdate(req, res) {
    try {
      const product = await productService.adminUpdate(req.params.id, req.body);
      res.status(200).json(product);
    } catch (err) { this._sendError(res, err); }
  }

  async adminDelete(req, res) {
    try {
      const result = await productService.adminDelete(req.params.id);
      res.status(200).json(result);
    } catch (err) { this._sendError(res, err); }
  }
}

module.exports = new ProductController();
