const rolePermissions = require('../config/permissions');

const permissionsResolver = {
  Query: {
    getAvailableActions: (_, { workflow, status, role }) => {
      console.log("Workflow Permissions Request:", { workflow, status, role }); // Debugging

      // Check if the workflow exists in the permissions configuration
      if (!rolePermissions[workflow]) {
        throw new Error(`Invalid workflow: ${workflow}`);
      }

      // Fetch actions based on workflow, role, and status
      const actions = rolePermissions[workflow][role]?.[status] || [];
      console.log("Available Actions:", actions); // Debugging

      return actions;
    },
  },
};


module.exports = permissionsResolver;
