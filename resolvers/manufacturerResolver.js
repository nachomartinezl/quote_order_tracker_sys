const Manufacturer = require('../models/Manufacturer');
const Product = require('../models/Product');
const User = require('../models/User');

const manufacturerResolver = {
  Manufacturer: {
    assignedRep: async (manufacturer) => {
      if (!manufacturer.assignedRepId) return null;
      return await User.findById(manufacturer.assignedRepId);
    },
    products: async (manufacturer) => {
      return await Product.find({ manufacturerId: manufacturer._id });
    },
  },
  Query: {
    getManufacturers: async (_, __, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      return await Manufacturer.find();
    },
    getManufacturer: async (_, { id }, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      return await Manufacturer.findById(id);
    },
  },
  Mutation: {
    createManufacturer: async (_, args, context) => {
      if (context.role !== 'admin' && context.role !== 'purchases') {
        throw new Error('Unauthorized');
      }
      const newManufacturer = new Manufacturer(args);
      return await newManufacturer.save();
    },
    updateManufacturer: async (_, { id, ...updates }, context) => {
      if (context.role !== 'admin' && context.role !== 'purchases') {
        throw new Error('Unauthorized');
      }
      return await Manufacturer.findByIdAndUpdate(id, updates, { new: true });
    },
    deleteManufacturer: async (_, { id }, context) => {
      if (context.role !== 'admin') {
        throw new Error('Unauthorized');
      }
      await Manufacturer.findByIdAndDelete(id);
      return true;
    },
  },
};

module.exports = manufacturerResolver;
