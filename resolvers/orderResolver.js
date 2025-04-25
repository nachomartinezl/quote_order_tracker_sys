const Order = require("../models/Order");
const Client = require("../models/Client");
const mongoose = require("mongoose");

const {
  Types: { ObjectId },
} = mongoose;

const orderResolver = {
  Query: {
    // Fetch a specific order by ID
    getOrder: async (_, { id }) =>
      await Order.findById(new ObjectId(id)).populate(
        "client createdBy assignedPurchaser manufacturer"
      ),

    // Fetch orders filtered by user role or client ID
    getOrders: async (_, { userId, role, clientId }, context) => {
      const filter = {};

      if (clientId) {
        // Fetch orders for a specific client
        filter.client = new ObjectId(clientId);
      } else if (role === "admin") {
        // Admin can fetch all orders
      } else if (role === "sales") {
        // Sales reps see orders for their assigned clients
        const clients = await Client.find({ assignedRepId: new ObjectId(userId) }).select("_id");
        const clientIds = clients.map((client) => client._id);
        filter.client = { $in: clientIds };
      } else if (role === "purchases") {
        // Purchasers see only their assigned orders
        filter.assignedPurchaser = new ObjectId(userId);
      } else {
        throw new Error("Unauthorized: You do not have access to this data.");
      }

      return await Order.find(filter).populate(
        "client createdBy assignedPurchaser manufacturer"
      );
    },
  },

  Mutation: {
    // Create a new order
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
        createdBy,
      },
      context
    ) => {
     // if (context.role !== "purchaser" && context.role !== "admin") {
     //   throw new Error("Only Purchasers or Admins can create orders");
     // }

      const newOrder = new Order({
        client: new ObjectId(clientId),
        quoteId: new ObjectId(quoteId),
        products,
        description,
        totalAmount,
        deliveryDate,
        trackingNumber,
        //createdBy: new ObjectId(context.userId),
        createdBy: new ObjectId(createdBy),
        status: "order_pending",
      });

      const savedOrder = await newOrder.save();
      return await Order.findById(savedOrder._id).populate(
        "client createdBy assignedPurchaser manufacturer"
      );
    },

    // Purchaser submits an order for admin review
    purchaserSubmitReview: async (_, { orderId }, context) => {
      if (context.role !== "purchaser")
        throw new Error("Only Purchasers can submit orders for review");

      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "admin_review" },
        { new: true }
      );
    },

    // Admin approves an order for manufacturer confirmation
    adminApproveOrder: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "manufacturer_confirmation" },
        { new: true }
      );
    },

    // Manufacturer confirms the order
    confirmManufacturer: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "in_production" },
        { new: true }
      );
    },

    // Mark the order as ready to ship
    markAsReadyToShip: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "ready_to_ship" },
        { new: true }
      );
    },

    // Mark the order as shipped
    markAsShipped: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "shipped" },
        { new: true }
      );
    },

    // Mark the order as delivered
    markAsDelivered: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "delivered" },
        { new: true }
      );
    },

    // Mark the order as completed
    completeOrder: async (_, { orderId }) => {
      return await Order.findByIdAndUpdate(
        new ObjectId(orderId),
        { status: "completed" },
        { new: true }
      );
    },

    // Cancel an order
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
