const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  contactPerson: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  address: { type: String },
  assignedRepId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  orders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }],
  quotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Quote' }], // Add this field for quotes
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Client', clientSchema);
