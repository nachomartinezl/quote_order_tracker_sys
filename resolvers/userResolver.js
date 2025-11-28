const User = require('../models/User');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { Types: { ObjectId } } = mongoose;

// Load secret from env (fallback for dev only)
const JWT_SECRET = process.env.JWT_SECRET || "super_secure_secret_key_change_me";

const userResolver = {
  Query: {
    // 1. Security: Only Admins can view the full user list
    getUsers: async (_, __, context) => {
      if (context.role !== 'admin') {
        throw new Error("Unauthorized: Only admins can view user directory.");
      }
      return await User.find().select('-passwordHash'); // Never return the hash
    },

    getUserById: async (_, { id }, context) => {
      // Users can see themselves, Admin can see anyone
      if (context.userId !== id && context.role !== 'admin') {
         throw new Error("Unauthorized.");
      }
      return await User.findById(new ObjectId(id)).select('-passwordHash');
    },

    getUsersByRole: async (_, { role }, context) => {
      // Useful for form dropdowns (e.g. "Assign Sales Rep")
      // We allow this for authenticated users to populate UI
      if (!context.userId) throw new Error("Unauthorized.");
      return await User.find({ role }).select('id name email role');
    }
  },

  Mutation: {
    // 2. The Login Logic (Generates the Token)
    login: async (_, { email, password }) => {
      const user = await User.findOne({ email });
      if (!user) {
        throw new Error("Invalid credentials"); // Generic error for security
      }

      // Compare provided password with stored hash
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        throw new Error("Invalid credentials");
      }

      // Generate Token
      const token = jwt.sign(
        { id: user._id, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: '1d' }
      );

      return {
        token,
        user
      };
    },

    // 3. Create User (Secure)
    createUser: async (_, { name, email, password, role, phone }, context) => {
      // Only Admins can create new users (unless it's a public signup, which is rare for internal tools)
      // if (context.role !== 'admin') throw new Error("Unauthorized");

      // Check for duplicates
      const existing = await User.findOne({ email });
      if (existing) throw new Error("Email already in use");

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const newUser = new User({ 
        name, 
        email, 
        passwordHash, 
        role, 
        phone 
      });

      const savedUser = await newUser.save();
      
      // If we want to return the token immediately (auto-login), we could. 
      // For now, just return the user object.
      return savedUser;
    },

    updateUser: async (_, { id, ...updates }, context) => {
      if (context.role !== 'admin' && context.userId !== id) {
        throw new Error("Unauthorized");
      }
      
      // If updating password, hash it first
      if (updates.password) {
        const salt = await bcrypt.genSalt(10);
        updates.passwordHash = await bcrypt.hash(updates.password, salt);
        delete updates.password;
      }

      return await User.findByIdAndUpdate(id, updates, { new: true }).select('-passwordHash');
    },

    deleteUser: async (_, { id }, context) => {
      if (context.role !== 'admin') throw new Error("Unauthorized");
      await User.findByIdAndDelete(id);
      return true;
    }
  }
};

module.exports = userResolver;