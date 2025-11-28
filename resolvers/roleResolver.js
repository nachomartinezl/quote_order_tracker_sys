const Role = require('../models/Role');

const roleResolver = {
  Query: {
    getRoles: async (_, __, context) => {
      if (context.role !== 'admin') throw new Error('Unauthorized');
      return await Role.find();
    },
    getRole: async (_, { id }, context) => {
      if (context.role !== 'admin') throw new Error('Unauthorized');
      return await Role.findById(id);
    },
  },
  Mutation: {
    createRole: async (_, { roleName, permissions }, context) => {
      if (context.role !== 'admin') throw new Error('Unauthorized');
      const newRole = new Role({ roleName, permissions });
      return await newRole.save();
    },
    updateRole: async (_, { id, ...updates }, context) => {
      if (context.role !== 'admin') throw new Error('Unauthorized');
      return await Role.findByIdAndUpdate(id, updates, { new: true });
    },
    deleteRole: async (_, { id }, context) => {
      if (context.role !== 'admin') throw new Error('Unauthorized');
      await Role.findByIdAndDelete(id);
      return true;
    },
  },
};

module.exports = roleResolver;
