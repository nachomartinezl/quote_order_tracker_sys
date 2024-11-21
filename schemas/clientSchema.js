const { gql } = require('apollo-server-express');

const clientSchema = gql`
  type Client {
    id: ID!
    companyName: String!
    contactPerson: String!
    email: String!
    phone: String
    address: String
    assignedRepId: ID
    createdAt: String
    updatedAt: String
  }

  type Query {
    getClients: [Client]
    getClientById(id: ID!): Client
    getClientsByUser(userId: ID!): [Client]
  }

  type Mutation {
    addClient(companyName: String!, contactPerson: String!, email: String!, phone: String, address: String): Client
  }
`;

module.exports = clientSchema;
