const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    type: { type: String, enum: ['COUPON'], default: 'COUPON' },
    image_url: { type: String, required: [true, 'image_url is required'] },

    // --- Pricing (Admin-only — NEVER sent to resellers or customers) ---
    cost_price: { type: Number, required: [true, 'cost_price is required'], min: 0 },
    margin_percentage: { type: Number, required: [true, 'margin_percentage is required'], min: 0 },
    // Derived: computed server-side in pre-save hook, never accepted from client
    minimum_sell_price: { type: Number },

    // --- State ---
    is_sold: { type: Boolean, default: false },
    sold_price: { type: Number },
    sold_channel: { type: String, enum: ['CUSTOMER', 'RESELLER'] },

    // --- Coupon value (hidden until purchase) ---
    value_type: { type: String, enum: ['STRING', 'IMAGE'], required: [true, 'value_type is required'] },
    value: { type: String, required: [true, 'Coupon value is required'] },
  },
  {
    // Use created_at / updated_at timestamps as per assignment spec
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// ----------------------------------------------------------------
// Pre-save hook: always compute minimum_sell_price server-side
// Formula: cost_price * (1 + margin_percentage / 100)
// ----------------------------------------------------------------
ProductSchema.pre('save', function (next) {
  this.minimum_sell_price = parseFloat(
    (this.cost_price * (1 + this.margin_percentage / 100)).toFixed(2)
  );
  next();
});

module.exports = mongoose.model('Product', ProductSchema);
