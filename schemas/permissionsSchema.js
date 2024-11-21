const { gql } = require('apollo-server-express');

const permissionsSchema = gql`
type Query {
  getAvailableActions(workflow: String!, status: String!, role: String!): [String!]!
}
`;

module.exports = permissionsSchema;
