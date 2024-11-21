
const Manufacturer = require('../models/Manufacturer');

const manufacturerResolver = {
  Query: {
    getManufacturer: async (_, { id }) => await Manufacturer.findById(id),
    getManufacturers: async () => await Manufacturer.find(),
    getManufacturersByUser: async (_, { userId }) => {
      try {
        // Find manufacturers assigned to the Sales Rep
        return await Manufacturer.find({ assignedRepId: userId });
      } catch (error) {
        throw new Error('Error fetching manufacturers associated with the purchases representative');
      }
    },
  },
  Mutation: {
    createManufacturer: async (_, { name, contactPerson, email, phone, address }) => {
      const newManufacturer = new Manufacturer({ name, contactPerson, email, phone, address });
      return await newManufacturer.save();
    },
    updateManufacturer: async (_, { id, ...updates }) => await Manufacturer.findByIdAndUpdate(id, updates, { new: true }),
    deleteManufacturer: async (_, { id }) => {
      await Manufacturer.findByIdAndDelete(id);
      return true;
    }
  }
};

module.exports = manufacturerResolver;
