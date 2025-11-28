const { gql } = require('apollo-server-express');

const roleSchema = gql`
  type Role {
    id: ID!
    roleName: String!
    permissions: [String]!
  }

  type Query {
    getRoles: [Role]
    getRole(id: ID!): Role
  }

  type Mutation {
    createRole(roleName: String!, permissions: [String]!): Role
    updateRole(id: ID!, roleName: String, permissions: [String]): Role
    deleteRole(id: ID!): Boolean
  }
`;

module.exports = roleSchema;
