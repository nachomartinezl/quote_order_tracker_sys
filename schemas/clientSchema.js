const { gql } = require('apollo-server-express');

const clientSchema = gql`
  type Client {
    id: ID!
    companyName: String!
    contactPerson: String!
    email: String!
    phone: String
    address: String
    assignedRep: User
    quotes: [Quote]
    orders: [Order]
    createdAt: String
    updatedAt: String
  }

  type Query {
    getClients: [Client]
    getClientById(id: ID!): Client
  }

  type Mutation {
    createClient(
      companyName: String!,
      contactPerson: String!,
      email: String!,
      phone: String,
      address: String,
      assignedRepId: ID
    ): Client

    updateClient(
      id: ID!,
      companyName: String,
      contactPerson: String,
      email: String,
      phone: String,
      address: String,
      assignedRepId: ID
    ): Client

    deleteClient(id: ID!): Boolean
  }
`;

module.exports = clientSchema;
