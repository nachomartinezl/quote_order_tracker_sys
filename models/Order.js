const mongoose = require('mongoose');

const orderProductSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  quoteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quote', index: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  assignedPurchaser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  manufacturer: { type: mongoose.Schema.Types.ObjectId, ref: 'Manufacturer' },
  
  description: String,

  status: {
    type: String,
    enum: [
      'order_pending', 'order_review', 'admin_review', 'manufacturer_confirmation', 
      'in_production', 'ready_to_ship', 'shipped', 'delivered', 'completed', 'cancelled'
    ],
    default: 'order_pending',
    index: true
  },

  products: [orderProductSchema],

  totalAmount: { 
    type: Number, 
    set: v => Math.round(v * 100) / 100 
  },
  
  deliveryDate: Date,
  trackingNumber: { type: String, trim: true },

}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);