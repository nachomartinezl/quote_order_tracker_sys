
const { gql } = require('apollo-server-express');

const manufacturerSchema = gql`
  type Manufacturer {
    id: ID!
    name: String!
    contactPerson: String
    assignedRepId: String
    email: String!
    phone: String
    address: String
    products: [Product]
    createdAt: String
    updatedAt: String
  }

  type Query {
    getManufacturer(id: ID!): Manufacturer
    getManufacturers: [Manufacturer]
    getManufacturersByUser(userId: ID!): [Manufacturer]
  }

  type Mutation {
    createManufacturer(name: String!, contactPerson: String, email: String!, phone: String, address: String): Manufacturer
    updateManufacturer(id: ID!, name: String, contactPerson: String, email: String, phone: String, address: String): Manufacturer
    deleteManufacturer(id: ID!): Boolean
  }
`;

module.exports = manufacturerSchema;
