const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  description: { type: String },
  category: { type: String, index: true },
  // Force 2 decimal places for price consistency
  unitPrice: { 
    type: Number, 
    required: true,
    set: v => Math.round(v * 100) / 100 
  },
  availableStock: { type: Number, default: 0, min: 0 }, // Prevent negative stock
  manufacturerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Manufacturer', index: true },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);