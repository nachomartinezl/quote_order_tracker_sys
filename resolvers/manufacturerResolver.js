const Manufacturer = require('../models/Manufacturer');
const Product = require('../models/Product'); // Needed for Field Resolver

const manufacturerResolver = {
  Query: {
    getManufacturer: async (_, { id }) => await Manufacturer.findById(id).populate('assignedRepId'),
    
    getManufacturers: async (_, __, context) => {
      // Role-based filtering
      const filter = {};
      if (context.role === 'purchases') {
        // Option A: Purchasers see ALL vendors (Common)
        // Option B: Purchasers see only vendors assigned to them (Strict)
        // filter.assignedRepId = context.userId; 
      }
      return await Manufacturer.find(filter).populate('assignedRepId').sort({ name: 1 });
    },
  },

  // FIELD RESOLVER: Efficiently fetch products only when asked
  Manufacturer: {
    assignedRep: (parent) => parent.assignedRepId,
    products: async (parent) => {
      return await Product.find({ manufacturer: parent._id });
    }
  },

  Mutation: {
    createManufacturer: async (_, args, context) => {
      if (!['admin', 'purchases'].includes(context.role)) {
        throw new Error("Unauthorized: Only Admin or Purchasers can add vendors.");
      }
      
      const newManufacturer = new Manufacturer({
        ...args,
        assignedRepId: context.role === 'purchases' ? context.userId : null
      });
      return await newManufacturer.save();
    },

    updateManufacturer: async (_, { id, ...updates }, context) => {
      if (!['admin', 'purchases'].includes(context.role)) throw new Error("Unauthorized");
      return await Manufacturer.findByIdAndUpdate(id, updates, { new: true });
    },

    deleteManufacturer: async (_, { id }, context) => {
      if (context.role !== 'admin') throw new Error("Unauthorized: Only Admin can delete vendors.");
      await Manufacturer.findByIdAndDelete(id);
      return true;
    }
  }
};

module.exports = manufacturerResolver;