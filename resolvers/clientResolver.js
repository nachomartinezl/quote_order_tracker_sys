
const Client = require('../models/Client');

const clientResolver = {
  Query: {
    getClients: async () => await Client.find(),
    getClientById: async (_, { id }) => await Client.findById(id)
  },
  Mutation: {
    addClient: async (_, { companyName, contactPerson, email, phone, address }) => {
      const newClient = new Client({ companyName, contactPerson, email, phone, address });
      return await newClient.save();
    }
  }
};

module.exports = clientResolver;
