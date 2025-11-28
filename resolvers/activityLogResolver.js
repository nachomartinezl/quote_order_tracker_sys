const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');

const activityLogResolver = {
  ActivityLog: {
    user: async (activityLog) => {
      if (!activityLog.userId) return null;
      return await User.findById(activityLog.userId);
    },
  },
  Query: {
    getActivityLogs: async (_, { userId }, context) => {
      if (!context.userId) throw new Error('Unauthorized');

      let filter = {};
      // Admins can filter by userId, otherwise users can only see their own logs.
      if (context.role === 'admin') {
        if (userId) {
          filter = { userId };
        }
      } else {
        filter = { userId: context.userId };
      }

      return await ActivityLog.find(filter);
    },
    getActivityLog: async (_, { id }, context) => {
      if (!context.userId) throw new Error('Unauthorized');

      const log = await ActivityLog.findById(id);
      if (!log) throw new Error('Log not found');

      // Admins or the user who owns the log can view it.
      if (context.role !== 'admin' && log.userId.toString() !== context.userId) {
        throw new Error('Unauthorized');
      }

      return log;
    },
  },
  Mutation: {
    createActivityLog: async (_, { userId, action, description, relatedId }, context) => {
      // Only admins should be able to create arbitrary log entries.
      if (context.role !== 'admin') {
        throw new Error('Unauthorized');
      }

      const newLog = new ActivityLog({
        userId,
        action,
        description,
        relatedId,
      });
      return await newLog.save();
    },
    deleteActivityLog: async (_, { id }, context) => {
      // Only admins can delete logs.
      if (context.role !== 'admin') {
        throw new Error('Unauthorized');
      }

      await ActivityLog.findByIdAndDelete(id);
      return true;
    },
  },
};

module.exports = activityLogResolver;
