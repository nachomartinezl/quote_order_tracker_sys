const rolePermissions = require('../config/permissions');

const permissionsResolver = {
  Query: {
    getAvailableActions: (_, { workflow, status }, context) => {
      if (!context.userId) {
        throw new Error('Unauthorized');
      }

      const role = context.role;

      if (!rolePermissions[workflow]) {
        throw new Error(`Invalid workflow: ${workflow}`);
      }

      const actions = rolePermissions[workflow][role]?.[status] || [];
      return actions;
    },
  },
};

module.exports = permissionsResolver;
