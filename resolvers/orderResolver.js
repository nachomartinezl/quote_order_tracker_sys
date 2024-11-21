const Order = require("../models/Order");
const Client = require("../models/Client");
const mongoose = require('mongoose');

const { Types: { ObjectId } } = mongoose;

const orderResolver = {
  Query: {
    getOrder: async (_, { id }) =>
      await Order.findById(new ObjectId(id)).populate(
        "client createdBy assignedPurchaser manufacturer"
      ),
    getOrdersByUser: async (_, { userId, role }, context) => {
      if (role === "admin") {
        return await Order.find().populate('client createdBy assignedPurchaser manufacturer');
      } else if (role === "sales") {
        const clients = await Client.find({ assignedRepId: new ObjectId(userId) }).select("_id");
        const clientIds = clients.map(client => client._id);
        return await Order.find({ client: { $in: clientIds } }).populate('client createdBy assignedPurchaser manufacturer');
      } else if (role === "purchaser") {
        return await Order.find({ assignedPurchaser: new ObjectId(userId) }).populate('client createdBy assignedPurchaser manufacturer');
      } else {
        throw new Error("Unauthorized: You do not have access to this data.");
      }
    }  
  },

  Mutation: {
    createOrder: async (
      _,
      {
        clientId,
        quoteId,
        description,
        products,
        totalAmount,
        deliveryDate,
        trackingNumber,
      },
      context
    ) => {
      //const role = context.role || "purchaser"; for testing!
      if (context.role !== "purchaser" && context.role !== "admin") {
        throw new Error("Only Purchasers or Admins can create orders");
      }

      const newOrder = new Order({
        client: new ObjectId(clientId),
        quoteId: new ObjectId(quoteId),
        products,
        description,
        totalAmount,
        deliveryDate,
        trackingNumber,
        createdBy: new ObjectId(context.userId),
        status: "order_pending",
      });

      const savedOrder = await newOrder.save();
      return await Order.findById(savedOrder._id).populate('client createdBy assignedPurchaser manufacturer');
    },

    purchaserSubmitReview: async (_, { orderId }, context) => {
      if (context.role !== "purchaser")
        throw new Error("Only Purchasers can submit orders for review");

      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "admin_review" },
        { new: true }
      );
    },

    adminApproveOrder: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "manufacturer_confirmation" },
        { new: true }
      );
    },

    confirmManufacturer: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "in_production" },
        { new: true }
      );
    },

    markAsReadyToShip: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "ready_to_ship" },
        { new: true }
      );
    },

    markAsShipped: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "shipped" },
        { new: true }
      );
    },

    markAsDelivered: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "delivered" },
        { new: true }
      );
    },

    completeOrder: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "completed" },
        { new: true }
      );
    },

    cancelOrder: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "cancelled" },
        { new: true }
      );
    },
  },
};

module.exports = orderResolver;
