const Quote = require('../models/Quote');

const quoteResolver = {
  Query: {
    // Fetch a single quote by ID
    getQuote: async (_, { id }) => {
      try {
        // Populate the client details
        const quote = await Quote.findById(id).populate('client');
        if (!quote) {
          throw new Error(`Quote with ID ${id} not found`);
        }
        console.log('Fetched Quote:', quote); // Debugging output
        return quote;
      } catch (error) {
        console.error(`Error fetching quote by ID: ${error.message}`);
        throw new Error('Failed to fetch quote');
      }
    },

    // Fetch all quotes
    getQuotes: async () => {
      try {
        // Populate the client details for all quotes
        const quotes = await Quote.find().populate('client');
        console.log('Fetched Quotes:', quotes); // Debugging output
        return quotes;
      } catch (error) {
        console.error(`Error fetching quotes: ${error.message}`);
        throw new Error('Failed to fetch quotes');
      }
    }
  },

  Mutation: {
    // Create a new quote
    createQuote: async (_, { clientId, products, margins, totalAmount, commissionRate, deliveryEstimate }) => {
      try {
        // Assign clientId to client field
        const newQuote = new Quote({
          client: clientId,
          products,
          margins,
          totalAmount,
          commissionRate,
          deliveryEstimate
        });
        const savedQuote = await newQuote.save();
        console.log('Quote Created:', savedQuote); // Debugging output
        return savedQuote;
      } catch (error) {
        console.error(`Error creating quote: ${error.message}`);
        throw new Error('Failed to create quote');
      }
    },

    // Update an existing quote
    updateQuote: async (_, { id, ...updates }) => {
      try {
        // Update the quote and populate client details
        const updatedQuote = await Quote.findByIdAndUpdate(
          id,
          updates,
          { new: true }
        ).populate('client');
        if (!updatedQuote) {
          throw new Error(`Quote with ID ${id} not found`);
        }
        console.log('Updated Quote:', updatedQuote); // Debugging output
        return updatedQuote;
      } catch (error) {
        console.error(`Error updating quote: ${error.message}`);
        throw new Error('Failed to update quote');
      }
    },

    // Delete a quote by ID
    deleteQuote: async (_, { id }) => {
      try {
        const deletedQuote = await Quote.findByIdAndDelete(id);
        if (!deletedQuote) {
          throw new Error(`Quote with ID ${id} not found`);
        }
        console.log('Deleted Quote:', deletedQuote); // Debugging output
        return true;
      } catch (error) {
        console.error(`Error deleting quote: ${error.message}`);
        throw new Error('Failed to delete quote');
      }
    }
  }
};

module.exports = quoteResolver;
