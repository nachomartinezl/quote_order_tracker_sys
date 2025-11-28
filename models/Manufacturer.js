const mongoose = require('mongoose');

const manufacturerSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, index: true },
  contactPerson: { type: String },
  email: { type: String, required: true },
  phone: { type: String },
  address: { type: String },
  country: { type: String }, // Good for logistics
  
  // Who manages this vendor? (Usually a Purchaser)
  assignedRepId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
}, { timestamps: true });

module.exports = mongoose.model('Manufacturer', manufacturerSchema);