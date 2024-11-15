const User = require('../models/User');

const userResolver = {
  Query: {
    getUsers: async () => await User.find(),
    getUserById: async (_, { id }) => await User.findById(id),
  },
  Mutation: {
    addUser: async (_, { name, email, password, role, phone }) => {
      const newUser = new User({ name, email, passwordHash: password, role, phone });
      return await newUser.save();
    },
    updateUser: async (_, { id, ...updates }) => {
      return await User.findByIdAndUpdate(id, updates, { new: true });
    },
    deleteUser: async (_, { id }) => {
      await User.findByIdAndDelete(id);
      return true;
    }
  }
};

module.exports = userResolver;
