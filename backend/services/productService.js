const jwt = require('jsonwebtoken');
const productRepository = require('../repositories/productRepository');

class ProductService {
  // ----------------------------------------------------------------
  // Helper: build an error with code + HTTP status attached
  // ----------------------------------------------------------------
  _error(message, error_code, statusCode) {
    const err = new Error(message);
    err.error_code = error_code;
    err.statusCode = statusCode;
    return err;
  }

  // ----------------------------------------------------------------
  // Helper: strip admin-only fields before sending to resellers/customers
  // Returns the public-facing product shape defined in the assignment.
  // ----------------------------------------------------------------
  _toPublicProduct(product) {
    const p = product.toObject ? product.toObject() : product;
    return {
      id: p._id,
      name: p.name,
      description: p.description,
      type: p.type,
      image_url: p.image_url,
      price: p.minimum_sell_price,   // exposed as "price" per assignment spec
      created_at: p.created_at,
      updated_at: p.updated_at,
      // value and value_type are intentionally omitted here
    };
  }

  // ----------------------------------------------------------------
  // RESELLER & CUSTOMER — public read
  // ----------------------------------------------------------------

  async getAvailableProducts() {
    const products = await productRepository.findAllUnsold();
    return products.map((p) => this._toPublicProduct(p));
  }

  async getProductById(id) {
    const product = await productRepository.findById(id);
    if (!product) throw this._error('Product not found.', 'PRODUCT_NOT_FOUND', 404);
    if (product.is_sold) throw this._error('This product has already been sold.', 'PRODUCT_ALREADY_SOLD', 409);
    return this._toPublicProduct(product);
  }

  // ----------------------------------------------------------------
  // RESELLER — purchase
  // ----------------------------------------------------------------

  async resellerPurchase(id, reseller_price) {
    // 1. Exists?
    const product = await productRepository.findById(id);
    if (!product) throw this._error('Product not found.', 'PRODUCT_NOT_FOUND', 404);

    // 2. Not sold?
    if (product.is_sold) throw this._error('This product has already been sold.', 'PRODUCT_ALREADY_SOLD', 409);

    // 3. Price provided and valid?
    if (reseller_price === undefined || reseller_price === null) {
      throw this._error('reseller_price is required.', 'VALIDATION_ERROR', 400);
    }
    if (Number(reseller_price) < product.minimum_sell_price) {
      throw this._error(
        `Reseller price (${reseller_price}) is below the minimum sell price (${product.minimum_sell_price}).`,
        'RESELLER_PRICE_TOO_LOW',
        400
      );
    }

    // 4. Atomic sell — handles race conditions
    const sold = await productRepository.atomicMarkAsSold(id, Number(reseller_price), 'RESELLER');
    if (!sold) throw this._error('This product has already been sold.', 'PRODUCT_ALREADY_SOLD', 409);

    return {
      product_id: product._id,
      final_price: Number(reseller_price),
      value_type: product.value_type,
      value: product.value,
    };
  }

  // ----------------------------------------------------------------
  // CUSTOMER — purchase (price is always minimum_sell_price)
  // ----------------------------------------------------------------

  async customerPurchase(id) {
    const product = await productRepository.findById(id);
    if (!product) throw this._error('Product not found.', 'PRODUCT_NOT_FOUND', 404);
    if (product.is_sold) throw this._error('This product has already been sold.', 'PRODUCT_ALREADY_SOLD', 409);

    const sold = await productRepository.atomicMarkAsSold(id, product.minimum_sell_price, 'CUSTOMER');
    if (!sold) throw this._error('This product has already been sold.', 'PRODUCT_ALREADY_SOLD', 409);

    return {
      product_id: product._id,
      final_price: product.minimum_sell_price,
      value_type: product.value_type,
      value: product.value,
    };
  }

  // ----------------------------------------------------------------
  // ADMIN — authentication
  // ----------------------------------------------------------------

  async adminLogin(password) {
    if (!password || password !== process.env.ADMIN_PASSWORD) {
      throw this._error('Invalid admin password.', 'UNAUTHORIZED', 401);
    }
    const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    });
    return { token };
  }

  // ----------------------------------------------------------------
  // ADMIN — CRUD
  // ----------------------------------------------------------------

  async adminGetAll() {
    const products = await productRepository.findAll();
    return products.map((p) => {
      const obj = p.toObject();
      return {
        id: obj._id,
        name: obj.name,
        description: obj.description,
        type: obj.type,
        image_url: obj.image_url,
        cost_price: obj.cost_price,
        margin_percentage: obj.margin_percentage,
        minimum_sell_price: obj.minimum_sell_price,
        is_sold: obj.is_sold,
        sold_price: obj.sold_price,
        sold_channel: obj.sold_channel,
        value_type: obj.value_type,
        value: obj.value,
        created_at: obj.created_at,
        updated_at: obj.updated_at,
      };
    });
  }

  async adminCreate(data) {
    const { name, description, image_url, cost_price, margin_percentage, value_type, value } = data;

    if (!name || !description || !image_url || cost_price === undefined || margin_percentage === undefined || !value_type || !value) {
      throw this._error(
        'All fields are required: name, description, image_url, cost_price, margin_percentage, value_type, value.',
        'VALIDATION_ERROR',
        400
      );
    }
    if (Number(cost_price) < 0) throw this._error('cost_price must be >= 0.', 'VALIDATION_ERROR', 400);
    if (Number(margin_percentage) < 0) throw this._error('margin_percentage must be >= 0.', 'VALIDATION_ERROR', 400);

    // minimum_sell_price is auto-computed by Product pre-save hook
    return await productRepository.create({
      name,
      description,
      type: 'COUPON',
      image_url,
      cost_price: Number(cost_price),
      margin_percentage: Number(margin_percentage),
      value_type,
      value,
    });
  }

  async adminUpdate(id, data) {
    // Only allow safe fields — never accept minimum_sell_price or is_sold from client
    const allowed = ['name', 'description', 'image_url', 'cost_price', 'margin_percentage', 'value_type', 'value'];
    const updateData = {};
    allowed.forEach((key) => {
      if (data[key] !== undefined) updateData[key] = data[key];
    });
    if (updateData.cost_price !== undefined) updateData.cost_price = Number(updateData.cost_price);
    if (updateData.margin_percentage !== undefined) updateData.margin_percentage = Number(updateData.margin_percentage);

    const product = await productRepository.update(id, updateData);
    if (!product) throw this._error('Product not found.', 'PRODUCT_NOT_FOUND', 404);
    return product;
  }

  async adminDelete(id) {
    const product = await productRepository.delete(id);
    if (!product) throw this._error('Product not found.', 'PRODUCT_NOT_FOUND', 404);
    return { message: 'Product deleted successfully.' };
  }
}

module.exports = new ProductService();
