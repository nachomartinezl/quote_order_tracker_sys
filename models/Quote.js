const mongoose = require('mongoose');

// Sub-schema for products to ensure structure
const quoteProductSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String, // Snapshot name in case product changes later
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true }
}, { _id: false }); // No need for individual IDs for line items usually

const quoteSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  assignedSalesRep: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  assignedPurchaser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  
  description: String,
  
  status: { 
    type: String, 
    enum: [
      'quote_created', 'purchaser_review', 'admin_review', 'sales_review', 
      'client_confirmation', 'final_admin_approval', 'approved', 'rejected', 'canceled'
    ], 
    default: 'quote_created',
    index: true
  },

  products: [quoteProductSchema],

  margins: {
    suggestedPrice: Number,
    purchasePrice: Number
  },

  documents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
  
  totalAmount: { 
    type: Number, 
    set: v => Math.round(v * 100) / 100 
  },
  
  commissionRate: Number,
  deliveryEstimate: Date,
  
}, { timestamps: true });

module.exports = mongoose.model('Quote', quoteSchema);