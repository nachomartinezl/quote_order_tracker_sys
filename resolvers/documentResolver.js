const Document = require('../models/Document');
const Quote = require('../models/Quote');
const User = require('../models/User');

const documentResolver = {
  Document: {
    quote: async (document) => {
      if (!document.quoteId) return null;
      return await Quote.findById(document.quoteId);
    },
    uploadedBy: async (document) => {
      if (!document.uploadedBy) return null;
      return await User.findById(document.uploadedBy);
    },
  },
  Query: {
    getDocument: async (_, { id }, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      return await Document.findById(id);
    },
    getDocuments: async (_, { quoteId }, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      const filter = quoteId ? { quoteId } : {};
      return await Document.find(filter);
    },
  },
  Mutation: {
    createDocument: async (_, { quoteId, fileName, fileType, url }, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      const newDocument = new Document({
        quoteId,
        fileName,
        fileType,
        url,
        uploadedBy: context.userId,
      });
      return await newDocument.save();
    },
    updateDocument: async (_, { id, fileName }, context) => {
        if (!context.userId) throw new Error('Unauthorized');
        return await Document.findByIdAndUpdate(id, { fileName }, { new: true });
    },
    deleteDocument: async (_, { id }, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      await Document.findByIdAndDelete(id);
      return true;
    },
  },
};

module.exports = documentResolver;
