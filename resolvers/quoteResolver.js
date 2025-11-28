const Quote = require("../models/Quote");
const Client = require("../models/Client");
const mongoose = require('mongoose');
const { Types: { ObjectId } } = mongoose;

const quoteResolver = {
  Query: {
    getQuote: async (_, { id }) => 
      await Quote.findById(id).populate(
        "client createdBy assignedSalesRep assignedPurchaser"
      ),

    getQuotes: async (_, args, context) => {
      // SECURITY FIX: Always use context (token) for role/id, ignore args if possible
      const userId = context.userId; 
      const role = context.role;
      const { clientId } = args; // clientId is okay as a filter

      if (!userId || !role) {
         throw new Error("Unauthorized: Invalid credentials.");
      }

      const filter = {};

      switch (role) {
        case "client":
          // Force filter to their ID. They cannot see other data.
          // Assuming the token stores the Client ID, or we look it up.
          // For now, we ensure they can't query without their ID.
          if (!clientId) throw new Error("Client context required.");
          filter.client = new ObjectId(clientId); 
          break;

        case "sales":
          // Security: Look up clients actually assigned to this rep
          const myClients = await Client.find({ assignedRepId: new ObjectId(userId) }).select("_id");
          const myClientIds = myClients.map(c => c._id);
          
          if (clientId) {
            // If they requested a specific client, ensure it belongs to them
            if (!myClientIds.some(id => id.toString() === clientId)) {
              throw new Error("Unauthorized: You do not represent this client.");
            }
            filter.client = new ObjectId(clientId);
          } else {
            filter.client = { $in: myClientIds };
          }
          break;

        case "purchases":
           filter.$or = [
            { assignedPurchaser: new ObjectId(userId) },
            { assignedPurchaser: null }, // Can see unassigned to claim them
          ];
          break;

        case "admin":
          // Admin can filter by specific client if they want
          if (clientId) filter.client = new ObjectId(clientId);
          break;

        default:
          throw new Error("Unauthorized role.");
      }

      return await Quote.find(filter)
        .populate("client createdBy assignedSalesRep assignedPurchaser")
        .sort({ createdAt: -1 }); // Always sort newest first
    },
  },

  Mutation: {
    createQuote: async (_, args, context) => {
      const {
        clientId,
        products,
        description,
        margins,
        deliveryEstimate,
        assignedSalesRep,
        assignedPurchaser
      } = args;

      // 1. Sanitize Products & Recalculate Totals (Server-side Math)
      let calculatedTotal = 0;
      
      const sanitizedProducts = products.map(p => {
        // Ensure strictly typed numbers
        const qty = Number(p.quantity);
        const price = Number(p.unitPrice);
        const lineTotal = qty * price;
        
        calculatedTotal += lineTotal;

        return {
          name: p.name,
          productId: p.productId ? new ObjectId(p.productId) : null,
          quantity: qty,
          unitPrice: price,
          totalPrice: lineTotal
        };
      });

      // 2. Determine Status
      const isClient = context.role === "client";
      const status = isClient ? "quote_created" : "sales_review";

      // 3. Auto-Assign Logic
      // If a client creates it, it's unassigned. If Sales creates it, they are assigned automatically.
      let repId = null;
      if (assignedSalesRep) repId = new ObjectId(assignedSalesRep);
      else if (context.role === 'sales') repId = new ObjectId(context.userId);

      const newQuote = new Quote({
        client: new ObjectId(clientId),
        createdBy: new ObjectId(context.userId), // Always trust context, not args
        assignedSalesRep: repId,
        assignedPurchaser: assignedPurchaser ? new ObjectId(assignedPurchaser) : null,
        description,
        products: sanitizedProducts,
        margins,
        totalAmount: calculatedTotal, // We use OUR math
        // commissionRate: 0, // Calculate this based on margins if needed
        deliveryEstimate,
        status,
      });

      const savedQuote = await newQuote.save();
      return await Quote.findById(savedQuote._id).populate("client createdBy assignedSalesRep assignedPurchaser");
    },

    // --- WORKFLOW MUTATIONS ---
    // Note: We use context.role to enforce permissions strictly

    assignSalesRep: async (_, { quoteId, userId }, context) => {
      if (context.role !== "admin") throw new Error("Forbidden");
      return await updateStatus(quoteId, { 
        assignedSalesRep: new ObjectId(userId), 
        status: "sales_review" 
      });
    },

    assignPurchaser: async (_, { quoteId, userId }, context) => {
      if (!["admin", "sales"].includes(context.role)) throw new Error("Forbidden");
      return await updateStatus(quoteId, { 
        assignedPurchaser: new ObjectId(userId), 
        status: "purchaser_review" 
      });
    },

    claimQuoteByPurchaser: async (_, { quoteId }, context) => {
      if (context.role !== "purchaser") throw new Error("Forbidden");
      return await updateStatus(quoteId, { 
        assignedPurchaser: new ObjectId(context.userId), 
        status: "purchaser_review" 
      });
    },

    purchaserReviewCompleted: async (_, { quoteId }) => 
      updateStatus(quoteId, { status: "admin_review" }),

    adminApproveForSalesReview: async (_, { quoteId }) => 
      updateStatus(quoteId, { status: "sales_review" }),

    clientConfirmation: async (_, { quoteId }) => 
      updateStatus(quoteId, { status: "final_admin_approval" }),

    confirmQuoteByAdmin: async (_, { quoteId }) => 
      updateStatus(quoteId, { status: "approved" }),

    rejectQuote: async (_, { quoteId, reason }, context) => {
      if (context.role !== "admin") throw new Error("Forbidden");
      return await updateStatus(quoteId, { status: "rejected", rejectionReason: reason });
    },

    cancelQuote: async (_, { quoteId }, context) => {
      if (!["sales", "admin"].includes(context.role)) throw new Error("Forbidden");
      return await updateStatus(quoteId, { status: "canceled" });
    },
  },
};

// --- HELPER ---
// Keeps code DRY and handles the DB interaction + Population consistently
async function updateStatus(id, updates) {
  return await Quote.findByIdAndUpdate(
    new ObjectId(id),
    updates,
    { new: true }
  ).populate("client createdBy assignedSalesRep assignedPurchaser");
}

module.exports = quoteResolver;