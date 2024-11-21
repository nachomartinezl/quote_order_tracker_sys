const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  quoteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quote' },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  assignedPurchaser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  manufacturer: { type: mongoose.Schema.Types.ObjectId, ref: 'Manufacturer' },
  description: String,

  status: {
    type: String,
    enum: [
      'order_pending',
      'order_review',
      'admin_review',
      'manufacturer_confirmation',
      'in_production',
      'ready_to_ship',
      'shipped',
      'delivered',
      'completed',
      'cancelled'
    ],
    default: 'order_pending'
  },

  products: [
    {
      productId: mongoose.Schema.Types.ObjectId,
      name: String,
      quantity: Number,
      unitPrice: Number,
      totalPrice: Number
    }
  ],

  totalAmount: Number,
  deliveryDate: Date,
  trackingNumber: String,

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
