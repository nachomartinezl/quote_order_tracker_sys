
const Role = require('../models/Role');

const roleResolver = {
  Query: {
    getRoles: async () => await Role.find()
  },
  Mutation: {
    addRole: async (_, { roleName, permissions }) => {
      const newRole = new Role({ roleName, permissions });
      return await newRole.save();
    }
  }
};

module.exports = roleResolver;
