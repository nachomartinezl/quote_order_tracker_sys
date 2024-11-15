const { gql } = require('apollo-server-express');

const roleSchema = gql`
  type Role {
    id: ID!
    roleName: String!
    permissions: [String]!
  }

  type Query {
    getRoles: [Role]
  }

  type Mutation {
    addRole(roleName: String!, permissions: [String]!): Role
  }
`;

module.exports = roleSchema;
