
const Quote = require('../models/Quote');

const quoteResolver = {
  Query: {
    getQuote: async (_, { id }) => await Quote.findById(id),
    getQuotes: async () => await Quote.find()
  },
  Mutation: {
    createQuote: async (_, { clientId, products, margins, totalAmount, commissionRate, deliveryEstimate }) => {
      const newQuote = new Quote({ clientId, products, margins, totalAmount, commissionRate, deliveryEstimate });
      return await newQuote.save();
    },
    updateQuote: async (_, { id, ...updates }) => await Quote.findByIdAndUpdate(id, updates, { new: true }),
    deleteQuote: async (_, { id }) => {
      await Quote.findByIdAndDelete(id);
      return true;
    }
  }
};

module.exports = quoteResolver;
