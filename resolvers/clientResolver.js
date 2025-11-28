const Client = require('../models/Client');
const User = require('../models/User');
const Order = require('../models/Order');
const Quote = require('../models/Quote');

const clientResolver = {
  Client: {
    assignedRep: async (client) => {
      if (!client.assignedRepId) return null;
      return await User.findById(client.assignedRepId);
    },
    quotes: async (client) => {
      return await Quote.find({ client: client._id });
    },
    orders: async (client) => {
      return await Order.find({ client: client._id });
    },
  },
  Query: {
    getClients: async (_, __, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      if (context.role === 'admin') {
        return await Client.find();
      }
      return await Client.find({ assignedRepId: context.userId });
    },
    getClientById: async (_, { id }, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      const client = await Client.findById(id);
      if (!client) throw new Error('Client not found');

      if (context.role !== 'admin' && client.assignedRepId.toString() !== context.userId) {
        throw new Error('Unauthorized');
      }
      return client;
    },
  },
  Mutation: {
    createClient: async (_, { companyName, contactPerson, email, phone, address, assignedRepId }, context) => {
      if (context.role !== 'admin' && context.role !== 'sales') {
        throw new Error('Unauthorized');
      }

      const newClient = new Client({
        companyName,
        contactPerson,
        email,
        phone,
        address,
        assignedRepId: assignedRepId || context.userId,
      });

      return await newClient.save();
    },
    updateClient: async (_, { id, ...updates }, context) => {
      if (!context.userId) throw new Error('Unauthorized');

      const client = await Client.findById(id);
      if (!client) throw new Error('Client not found');

      if (context.role !== 'admin' && client.assignedRepId.toString() !== context.userId) {
        throw new Error('Unauthorized');
      }

      return await Client.findByIdAndUpdate(id, updates, { new: true });
    },
    deleteClient: async (_, { id }, context) => {
      if (context.role !== 'admin') {
        throw new Error('Unauthorized');
      }
      await Client.findByIdAndDelete(id);
      return true;
    },
  },
};

module.exports = clientResolver;
