const { gql } = require('apollo-server-express');

const activityLogSchema = gql`
type ActivityLog {
    id: ID!
    userId: User
    action: String
    description: String
    relatedId: ID
    timestamp: String
  }
  
  extend type Query {
    getActivityLogs(userId: ID!): [ActivityLog]
  }
  
  extend type Mutation {
    createActivityLog(input: CreateActivityLogInput!): ActivityLog
  }
  
  input CreateActivityLogInput {
    userId: ID!
    action: String
    description: String
    relatedId: ID
  }
`;

module.exports = activityLogSchema;