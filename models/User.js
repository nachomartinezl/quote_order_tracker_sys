const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true }, // Ensure you hash this!
  role: { 
    type: String, 
    enum: ['admin', 'sales', 'purchases', 'accountant', 'client'], 
    required: true,
    index: true // Useful for "Find all Sales Reps"
  },
  permissions: { type: [String], default: [] },
  phone: { type: String },
  unreadNotificationsCount: { type: Number, default: 0 },
}, { timestamps: true }); // Mongoose handles createdAt/updatedAt automatically

module.exports = mongoose.model('User', userSchema);