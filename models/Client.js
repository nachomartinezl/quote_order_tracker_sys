const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  companyName: { type: String, required: true, index: true }, // Indexed for search
  contactPerson: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true }, // Unique index
  phone: { type: String },
  address: { type: String },
  
  // Index this so we can quickly find "My Clients"
  assignedRepId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  
}, { 
  timestamps: true,
  toJSON: { virtuals: true }, // Allow population
  toObject: { virtuals: true } 
});

// VIRTUALS: This lets you populate 'orders' without storing them in the database
clientSchema.virtual('orders', {
  ref: 'Order',
  localField: '_id',
  foreignField: 'client'
});

clientSchema.virtual('quotes', {
  ref: 'Quote',
  localField: '_id',
  foreignField: 'client'
});

module.exports = mongoose.model('Client', clientSchema);