const Product = require('../models/Product');

class ProductRepository {
  /** Returns all unsold products, newest first */
  async findAllUnsold() {
    return await Product.find({ is_sold: false }).sort({ created_at: -1 });
  }

  /** Returns ALL products (admin view), newest first */
  async findAll() {
    return await Product.find().sort({ created_at: -1 });
  }

  /** Find a single product by MongoDB _id */
  async findById(id) {
    return await Product.findById(id);
  }

  /** Create a new product. minimum_sell_price is computed by pre-save hook. */
  async create(data) {
    return await Product.create(data);
  }

  /**
   * Partial update of a product.
   * If cost_price or margin_percentage change, recomputes minimum_sell_price.
   */
  async update(id, data) {
    // If pricing fields are in the update, recompute minimum_sell_price
    if (data.cost_price !== undefined || data.margin_percentage !== undefined) {
      const current = await Product.findById(id);
      if (!current) return null;
      const cost = data.cost_price !== undefined ? data.cost_price : current.cost_price;
      const margin = data.margin_percentage !== undefined ? data.margin_percentage : current.margin_percentage;
      data.minimum_sell_price = parseFloat((cost * (1 + margin / 100)).toFixed(2));
    }

    return await Product.findByIdAndUpdate(
      id,
      { ...data, updated_at: new Date() },
      { new: true, runValidators: true }
    );
  }

  /** Hard-delete a product by _id */
  async delete(id) {
    return await Product.findByIdAndDelete(id);
  }

  /**
   * Atomic sell: uses findOneAndUpdate with is_sold: false condition.
   * Returns the updated document, or null if already sold / not found.
   * This prevents race conditions (double-selling).
   */
  async atomicMarkAsSold(id, sold_price, sold_channel) {
    return await Product.findOneAndUpdate(
      { _id: id, is_sold: false },
      { $set: { is_sold: true, sold_price, sold_channel, updated_at: new Date() } },
      { new: true }
    );
  }
}

module.exports = new ProductRepository();
