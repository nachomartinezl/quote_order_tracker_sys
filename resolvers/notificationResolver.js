
const Notification = require('../models/Notification');

const notificationResolver = {
  Query: {
    getNotifications: async (_, { userId }) => await Notification.find({ userId })
  },
  Mutation: {
    markNotificationAsRead: async (_, { id }) => {
      return await Notification.findByIdAndUpdate(id, { status: 'read' }, { new: true });
    },
    deleteNotification: async (_, { id }) => {
      await Notification.findByIdAndDelete(id);
      return true;
    }
  }
};

module.exports = notificationResolver;
