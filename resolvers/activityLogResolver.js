
const ActivityLog = require('../models/ActivityLog');

const activityLogResolver = {
  Query: {
    getActivityLogs: async (_, { userId }) => await ActivityLog.find({ userId })
  },
  Mutation: {
    createActivityLog: async (_, { input }) => {
      const newLog = new ActivityLog(input);
      return await newLog.save();
    }
  }
};

module.exports = activityLogResolver;
