const { gql } = require('apollo-server-express');

const activityLogSchema = gql`
  type ActivityLog {
    id: ID!
    user: User
    action: String
    description: String
    relatedId: ID
    timestamp: String
  }

  type Query {
    getActivityLogs(userId: ID): [ActivityLog]
    getActivityLog(id: ID!): ActivityLog
  }

  type Mutation {
    createActivityLog(
      userId: ID!,
      action: String!,
      description: String,
      relatedId: ID
    ): ActivityLog

    deleteActivityLog(id: ID!): Boolean
  }
`;

module.exports = activityLogSchema;
