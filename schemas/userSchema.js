const { gql } = require('apollo-server-express');

const userSchema = gql`
  type User {
    id: ID!
    name: String!
    email: String!
    passwordHash: String
    role: String!
    phone: String
    unreadNotificationsCount: Int
    createdAt: String
    updatedAt: String
  }

  type Query {
    getUsers: [User]
    getUserById(id: ID!): User
    getUsersByRole(role: String!): [User]
  }

  type Mutation {
    addUser(name: String!, email: String!, password: String!, role: String!, phone: String): User
    updateUser(id: ID!, name: String, email: String, role: String, phone: String): User
    deleteUser(id: ID!): Boolean
  }
`;

module.exports = userSchema;
