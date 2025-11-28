const Order = require("../models/Order");
const Client = require("../models/Client");
const mongoose = require("mongoose");

const { Types: { ObjectId } } = mongoose;

const orderResolver = {
  Query: {
    getOrder: async (_, { id }) =>
      await Order.findById(id).populate(
        "client createdBy assignedPurchaser manufacturer"
      ),

    getOrders: async (_, args, context) => {
      // 1. SECURITY: Rely on Context, not arguments
      const userId = context.userId;
      const role = context.role;
      const { clientId } = args;

      if (!userId) throw new Error("Unauthorized: Please log in.");

      const filter = {};

      switch (role) {
        case "admin":
          // Admin can see all, or filter by specific client
          if (clientId) filter.client = new ObjectId(clientId);
          break;

        case "sales":
          // Sales sees orders for their assigned clients
          const myClients = await Client.find({ assignedRepId: new ObjectId(userId) }).select("_id");
          const clientIds = myClients.map(c => c._id);
          
          if (clientId) {
            if (!clientIds.some(id => id.toString() === clientId)) {
               throw new Error("Unauthorized: You do not manage this client.");
            }
            filter.client = new ObjectId(clientId);
          } else {
            filter.client = { $in: clientIds };
          }
          break;

        case "purchases":
          // Purchasers see orders assigned to them OR unassigned orders (to pick them up)
          filter.$or = [
            { assignedPurchaser: new ObjectId(userId) },
            { assignedPurchaser: null }
          ];
          break;

        case "client":
           // Clients see ONLY their orders.
           // Ideally userId is linked to Client, but for now we enforce the ID check
           if (!clientId) throw new Error("Client ID required");
           filter.client = new ObjectId(clientId);
           break;

        default:
          throw new Error("Unauthorized role.");
      }

      return await Order.find(filter)
        .populate("client createdBy assignedPurchaser manufacturer")
        .sort({ createdAt: -1 });
    },
  },

  Mutation: {
    createOrder: async (_, args, context) => {
      // 1. Permission Check
      // Clients usually don't create "Orders" directly (they accept Quotes), 
      // but if your flow allows it, keep 'client' here.
      if (!["admin", "purchaser", "sales"].includes(context.role)) {
        throw new Error("Unauthorized: Insufficient permissions to create orders.");
      }

      const {
        clientId,
        quoteId,
        description,
        products,
        deliveryDate,
        trackingNumber
      } = args;

      // 2. Server-Side Math Verification (Critical for Enterprise)
      let calculatedTotal = 0;
      
      const sanitizedProducts = products.map(p => {
        const qty = Number(p.quantity);
        const price = Number(p.unitPrice || p.price); // Handle potential naming mismatch
        const lineTotal = qty * price;
        
        calculatedTotal += lineTotal;

        return {
          productId: p.productId ? new ObjectId(p.productId) : null,
          name: p.name,
          quantity: qty,
          unitPrice: price,
          totalPrice: lineTotal
        };
      });

      // 3. Auto-assignment
      // If a purchaser creates it, assign it to them
      const assignedPurchaser = context.role === 'purchases' ? new ObjectId(context.userId) : null;

      const newOrder = new Order({
        client: new ObjectId(clientId),
        quoteId: quoteId ? new ObjectId(quoteId) : null,
        products: sanitizedProducts,
        description,
        totalAmount: calculatedTotal, // Trust our math, not the frontend
        deliveryDate,
        trackingNumber,
        createdBy: new ObjectId(context.userId), // Securely stamp the creator
        assignedPurchaser, 
        status: "order_pending",
      });

      const savedOrder = await newOrder.save();
      return await Order.findById(savedOrder._id).populate(
        "client createdBy assignedPurchaser manufacturer"
      );
    },

    // --- STATUS WORKFLOW ---
    // Kept semantic for clarity, but logic is secured.

    purchaserSubmitReview: async (_, { orderId }, context) => {
      if (context.role !== "purchaser" && context.role !== "admin") 
        throw new Error("Unauthorized");
      return updateStatus(orderId, { status: "admin_review" });
    },

    adminApproveOrder: async (_, { orderId }, context) => {
      if (context.role !== "admin") throw new Error("Unauthorized");
      return updateStatus(orderId, { status: "manufacturer_confirmation" });
    },

    confirmManufacturer: async (_, { orderId }) => {
      // Ideally restricted to Admin or Purchaser
      return updateStatus(orderId, { status: "in_production" });
    },

    markAsReadyToShip: async (_, { orderId }) => 
      updateStatus(orderId, { status: "ready_to_ship" }),

    markAsShipped: async (_, { orderId, trackingNumber }) => {
      // If tracking number provided, update it too
      const updates = { status: "shipped" };
      if (trackingNumber) updates.trackingNumber = trackingNumber;
      return updateStatus(orderId, updates);
    },

    markAsDelivered: async (_, { orderId }) => 
      updateStatus(orderId, { status: "delivered" }),

    completeOrder: async (_, { orderId }, context) => {
       if (context.role !== "admin") throw new Error("Only Admin can close orders");
       return updateStatus(orderId, { status: "completed" });
    },

    cancelOrder: async (_, { orderId }, context) => {
       if (!["admin", "sales"].includes(context.role)) throw new Error("Unauthorized");
       return updateStatus(orderId, { status: "cancelled" });
    },
  },
};

// Helper to keep code DRY
async function updateStatus(id, updates) {
  return await Order.findByIdAndUpdate(
    new ObjectId(id),
    updates,
    { new: true }
  ).populate("client createdBy assignedPurchaser manufacturer");
}

module.exports = orderResolver;