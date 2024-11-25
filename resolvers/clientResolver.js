const Client = require('../models/Client');

const clientResolver = {
  Query: {
    getClients: async (_, { userId, role }) => {
      try {
        if (role === 'admin') {
          // Admins can view all clients
          return await Client.find();
        } else {
          // Other roles (e.g., sales reps) see only their assigned clients
          return await Client.find({ assignedRepId: userId });
        }
      } catch (error) {
        throw new Error('Error fetching clients');
      }
    },
    getClientById: async (_, { id }) => {
      return await Client.findById(id)
        .populate('quotes') // Populate associated quotes
        .populate('orders'); // Populate associated orders
    },
  },
  Mutation: {
    addClient: async (_, { companyName, contactPerson, email, phone, address }) => {
      const newClient = new Client({ companyName, contactPerson, email, phone, address });
      return await newClient.save();
    },
  },
};

module.exports = clientResolver;
