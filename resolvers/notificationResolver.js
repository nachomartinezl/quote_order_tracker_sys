const Notification = require('../models/Notification');
const User = require('../models/User');
const Quote = require('../models/Quote');

const notificationResolver = {
  Notification: {
    user: async (notification) => {
      if (!notification.userId) return null;
      return await User.findById(notification.userId);
    },
    relatedQuote: async (notification) => {
      if (!notification.relatedQuoteId) return null;
      return await Quote.findById(notification.relatedQuoteId);
    },
  },
  Query: {
    getNotifications: async (_, __, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      return await Notification.find({ userId: context.userId });
    },
    getNotification: async (_, { id }, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      const notification = await Notification.findById(id);
      if (notification.userId.toString() !== context.userId) {
        throw new Error('Unauthorized');
      }
      return notification;
    },
  },
  Mutation: {
    createNotification: async (_, { userId, message, type, relatedQuoteId }, context) => {
      if (context.role !== 'admin') throw new Error('Unauthorized');
      const newNotification = new Notification({
        userId,
        message,
        type,
        relatedQuoteId,
      });
      return await newNotification.save();
    },
    updateNotificationStatus: async (_, { id, status }, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      const notification = await Notification.findById(id);
      if (notification.userId.toString() !== context.userId) {
        throw new Error('Unauthorized');
      }
      return await Notification.findByIdAndUpdate(id, { status }, { new: true });
    },
    deleteNotification: async (_, { id }, context) => {
      if (!context.userId) throw new Error('Unauthorized');
      const notification = await Notification.findById(id);
      if (notification.userId.toString() !== context.userId && context.role !== 'admin') {
        throw new Error('Unauthorized');
      }
      await Notification.findByIdAndDelete(id);
      return true;
    },
  },
};

module.exports = notificationResolver;
