
const Client = require('../models/Client');

const clientResolver = {
  Query: {
    getClients: async () => await Client.find(),
    getClientById: async (_, { id }) => await Client.findById(id),
    getClientsByUser: async (_, { userId }) => {
      try {
        // Find clients assigned to the Sales Rep
        return await Client.find({ assignedRepId: userId });
      } catch (error) {
        throw new Error('Error fetching clients associated with the sales representative');
      }
    },
  
  },
  Mutation: {
    addClient: async (_, { companyName, contactPerson, email, phone, address }) => {
      const newClient = new Client({ companyName, contactPerson, email, phone, address });
      return await newClient.save();
    }
  }
};

module.exports = clientResolver;
