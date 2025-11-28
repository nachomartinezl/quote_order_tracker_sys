const Product = require('../models/Product');
const Manufacturer = require('../models/Manufacturer');

const productResolver = {
  Product: {
    manufacturer: async (product) => {
      if (!product.manufacturerId) return null;
      return await Manufacturer.findById(product.manufacturerId);
    },
  },
  Query: {
    getProduct: async (_, { id }, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      return await Product.findById(id);
    },
    getProducts: async (_, __, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      return await Product.find();
    },
  },
  Mutation: {
    createProduct: async (_, { name, description, category, unitPrice, availableStock, manufacturerId }, context) => {
      if (context.role !== 'admin' && context.role !== 'purchases') {
        throw new Error('Unauthorized');
      }
      const newProduct = new Product({ name, description, category, unitPrice, availableStock, manufacturerId });
      return await newProduct.save();
    },
    updateProduct: async (_, { id, ...updates }, context) => {
      if (context.role !== 'admin' && context.role !== 'purchases') {
        throw new Error('Unauthorized');
      }
      return await Product.findByIdAndUpdate(id, updates, { new: true });
    },
    deleteProduct: async (_, { id }, context) => {
      if (context.role !== 'admin') {
        throw new Error('Unauthorized');
      }
      await Product.findByIdAndDelete(id);
      return true;
    },
  },
};

module.exports = productResolver;
