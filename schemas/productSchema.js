
const { gql } = require('apollo-server-express');

const productSchema = gql`
  type Product {
    id: ID!
    name: String!
    description: String
    category: String
    unitPrice: Float!
    availableStock: Int
    manufacturer: Manufacturer
    createdAt: String
    updatedAt: String
  }

  type Query {
    getProduct(id: ID!): Product
    getProducts: [Product]
  }

  type Mutation {
    createProduct(name: String!, description: String, category: String, unitPrice: Float!, availableStock: Int, manufacturerId: ID): Product
    updateProduct(id: ID!, name: String, description: String, category: String, unitPrice: Float, availableStock: Int): Product
    deleteProduct(id: ID!): Boolean
  }
`;

module.exports = productSchema;
