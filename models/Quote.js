const mongoose = require('mongoose');

const quoteSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedSalesRep: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedPurchaser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  description: String,
  
  status: { 
    type: String, 
    enum: [
      'quote_created',
      'purchaser_review',
      'admin_review',
      'sales_review',
      'client_confirmation',
      'final_admin_approval',
      'approved',
      'rejected',
      'canceled'
    ], 
    default: 'quote_created'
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
