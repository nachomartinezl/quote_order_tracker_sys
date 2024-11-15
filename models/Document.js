const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  quoteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quote' },
  fileName: { type: String, required: true },
  fileType: { type: String, required: true },
  url: { type: String, required: true }, // S3 URL or other file storage location
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Document', documentSchema);
    