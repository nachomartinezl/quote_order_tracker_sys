const Quote = require("../models/Quote");
const Client = require("../models/Client");
const mongoose = require('mongoose');

const { Types: { ObjectId } } = mongoose;

const quoteResolver = {
  Query: {
    getQuote: async (_, { id }) => 
      await Quote.findById(new ObjectId(id)).populate(
        "client createdBy assignedSalesRep assignedPurchaser"
      ),

      getQuotes: async (_, { userId, role, clientId }, context) => {
        const filter = {};
      
        if (role === "client") {
          // Clients can only see their own quotes
          if (!clientId) {
            throw new Error("Unauthorized: Client ID is required.");
          }
          filter.client = new ObjectId(clientId);
        } else if (clientId) {
          // Fetch quotes for a specific client (used by admins or sales)
          filter.client = new ObjectId(clientId);
        } else if (role === "admin") {
          // Admin can fetch all quotes
        } else if (role === "sales") {
          // Sales reps see quotes for their assigned clients
          const clients = await Client.find({ assignedRepId: new ObjectId(userId) }).select("_id");
          const clientIds = clients.map((client) => client._id);
          filter.client = { $in: clientIds };
        } else if (role === "purchases") {
          // Purchasers see quotes assigned to them or unassigned
          filter.$or = [
            { assignedPurchaser: new ObjectId(userId) },
            { assignedPurchaser: null },
          ];
        } else {
          throw new Error("Unauthorized: You do not have access to this data.");
        }
      
        return await Quote.find(filter).populate(
          "client createdBy assignedSalesRep assignedPurchaser"
        );
      },      
  },

  Mutation: {
    createQuote: async (
      _,
      {
        clientId,
        products,
        description,
        margins,
        totalAmount,
        commissionRate,
        deliveryEstimate,
        assignedSalesRep,
        assignedPurchaser,
        createdBy,
      },
      context
    ) => {
      const isClient = context.role === "client";
      const status = isClient ? "quote_created" : "sales_review";
      const newQuote = new Quote({
        client: new ObjectId(clientId),
        createdBy: new ObjectId(createdBy),
       // createdBy: context.userId,
        assignedSalesRep: assignedSalesRep ? new ObjectId(assignedSalesRep) : (isClient ? null : new ObjectId(context.userId)),
        assignedPurchaser,
        description,
        products,
        margins,
        totalAmount,
        commissionRate,
        deliveryEstimate,
        status,
      });

      const savedQuote = await newQuote.save();
      return await Quote.findById(savedQuote._id).populate("client createdBy assignedSalesRep assignedPurchaser");
    },

    assignSalesRep: async (_, { quoteId, userId }, context) => {
      if (context.role !== "admin") {
        throw new Error("Only Admins can assign Sales Reps");
      }

      return await Quote.findByIdAndUpdate(
        new ObjectId(quoteId),
        { assignedSalesRep: new ObjectId(userId), status: "sales_review" },
        { new: true }
      ).populate("assignedSalesRep");
    },

    assignPurchaser: async (_, { quoteId, userId }, context) => {
      if (context.role !== "admin" && context.role !== "sales") {
        throw new Error("Only Admins or Sales reps can assign Purchasers");
      }

      return await Quote.findByIdAndUpdate(
        new ObjectId(quoteId),
        { assignedPurchaser: new ObjectId(userId), status: "purchaser_review" },
        { new: true }
      ).populate("assignedPurchaser");
    },

    claimQuoteByPurchaser: async (_, { quoteId }, context) => {
      if (context.role !== "purchaser") {
        throw new Error("Only Purchasers can claim quotes");
      }

      return await Quote.findByIdAndUpdate(
        new ObjectId(quoteId),
        { assignedPurchaser: new ObjectId(context.userId), status: "purchaser_review" },
        { new: true }
      ).populate("assignedPurchaser");
    },

    purchaserReviewCompleted: async (_, { quoteId }) => {
      return await Quote.findByIdAndUpdate(
        new ObjectId(quoteId),
        { status: "admin_review" },
        { new: true }
      );
    },

    adminApproveForSalesReview: async (_, { quoteId }) => {
      return await Quote.findByIdAndUpdate(
        new ObjectId(quoteId),
        { status: "sales_review" },
        { new: true }
      );
    },

    clientConfirmation: async (_, { quoteId }) => {
      return await Quote.findByIdAndUpdate(
        new ObjectId(quoteId),
        { status: "final_admin_approval" },
        { new: true }
      );
    },

    confirmQuoteByAdmin: async (_, { quoteId }) => {
      return await Quote.findByIdAndUpdate(
        new ObjectId(quoteId),
        { status: "approved" },
        { new: true }
      );
    },

    rejectQuote: async (_, { quoteId, reason }, context) => {
      if (context.role !== "admin") {
        throw new Error("Only Admins can reject quotes");
      }

      return await Quote.findByIdAndUpdate(
        new ObjectId(quoteId),
        { status: "rejected", rejectionReason: reason },
        { new: true }
      );
    },

    cancelQuote: async (_, { quoteId }, context) => {
      if (context.role !== "sales" && context.role !== "admin") {
        throw new Error("Only Sales Reps or Admins can cancel quotes");
      }
      return await Quote.findByIdAndUpdate(
        new ObjectId(quoteId),
        { status: "canceled" },
        { new: true }
      );
    },
  },
};

module.exports = quoteResolver;
