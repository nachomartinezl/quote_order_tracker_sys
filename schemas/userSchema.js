const { gql } = require('apollo-server-express');

const userSchema = gql`
  type User {
    id: ID!
    name: String!
    email: String!
    role: String!
    phone: String
    unreadNotificationsCount: Int
    createdAt: String
    updatedAt: String
    # REMOVED: passwordHash (Security Best Practice: never expose it)
  }

  # New Type for Login Response
  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    getUsers: [User]
    getUserById(id: ID!): User
    getUsersByRole(role: String!): [User]
  }

  type Mutation {
    # 1. The Login Mutation (Required for Auth)
    login(email: String!, password: String!): AuthPayload

    # 2. Renamed to 'createUser' to match other resolvers (Standardization)
    createUser(
      name: String!, 
      email: String!, 
      password: String!, 
      role: String!, 
      phone: String
    ): User

    updateUser(id: ID!, name: String, email: String, role: String, phone: String): User
    deleteUser(id: ID!): Boolean
  }
`;

module.exports = userSchema;