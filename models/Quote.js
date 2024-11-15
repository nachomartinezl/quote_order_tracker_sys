const mongoose = require('mongoose');

const quoteSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['unclaimed', 'claimed', 'approved', 'rejected'], default: 'unclaimed' },
  products: [
    {
      productId: mongoose.Schema.Types.ObjectId,
      name: String,
      quantity: Number,
      unitPrice: Number,
      totalPrice: Number
    }
  ],
  margins: {
    suggestedPrice: Number,
    purchasePrice: Number
  },
  documents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
  totalAmount: Number,
  commissionRate: Number,
  deliveryEstimate: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Quote', quoteSchema);
