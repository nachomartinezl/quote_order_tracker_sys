const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  message: String,
  type: { type: String, enum: ['system', 'reminder', 'update'] },
  status: { type: String, enum: ['unread', 'read'], default: 'unread' },
  relatedQuoteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quote' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', notificationSchema);
