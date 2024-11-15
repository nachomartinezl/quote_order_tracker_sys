
const Product = require('../models/Product');

const productResolver = {
  Query: {
    getProduct: async (_, { id }) => await Product.findById(id),
    getProducts: async () => await Product.find()
  },
  Mutation: {
    createProduct: async (_, { name, description, category, unitPrice, availableStock, manufacturerId }) => {
      const newProduct = new Product({ name, description, category, unitPrice, availableStock, manufacturerId });
      return await newProduct.save();
    },
    updateProduct: async (_, { id, ...updates }) => await Product.findByIdAndUpdate(id, updates, { new: true }),
    deleteProduct: async (_, { id }) => {
      await Product.findByIdAndDelete(id);
      return true;
    }
  }
};

module.exports = productResolver;
