
const Order = require('../models/Order');

const orderResolver = {
  Query: {
    getOrder: async (_, { id }) => await Order.findById(id),
    getOrders: async () => await Order.find()
  },
  Mutation: {
    createOrder: async (_, { quoteId, clientId, salesRepId, status, paymentStatus, deliveryDate, trackingNumber }) => {
      const newOrder = new Order({ quoteId, clientId, salesRepId, status, paymentStatus, deliveryDate, trackingNumber });
      return await newOrder.save();
    },
    updateOrder: async (_, { id, ...updates }) => await Order.findByIdAndUpdate(id, updates, { new: true }),
    deleteOrder: async (_, { id }) => {
      await Order.findByIdAndDelete(id);
      return true;
    }
  }
};

module.exports = orderResolver;
