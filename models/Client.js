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
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

module.exports = mongoose.model('Client', clientSchema);