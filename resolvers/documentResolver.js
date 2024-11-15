
const Document = require('../models/Document');

const documentResolver = {
  Query: {
    getDocument: async (_, { id }) => await Document.findById(id),
    getDocuments: async () => await Document.find()
  },
  Mutation: {
    createDocument: async (_, { input }) => {
      const newDocument = new Document(input);
      return await newDocument.save();
    },
    deleteDocument: async (_, { id }) => {
      await Document.findByIdAndDelete(id);
      return true;
    }
  }
};

module.exports = documentResolver;
