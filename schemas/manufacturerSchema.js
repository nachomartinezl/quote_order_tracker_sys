const { gql } = require('apollo-server-express');

const manufacturerSchema = gql`
  type Manufacturer {
    id: ID!
    name: String!
    contactPerson: String
    email: String!
    phone: String
    address: String
    country: String
    
    # Relationships
    assignedRep: User
    products: [Product] # Field Resolver will handle this
    
    createdAt: String
    updatedAt: String
  }

  type Query {
    getManufacturers: [Manufacturer]
    getManufacturer(id: ID!): Manufacturer
  }

  type Mutation {
    createManufacturer(
      name: String!, 
      contactPerson: String, 
      email: String!, 
      phone: String, 
      address: String,
      country: String
    ): Manufacturer
    
    updateManufacturer(id: ID!, name: String, contactPerson: String, email: String, phone: String, address: String): Manufacturer
    deleteManufacturer(id: ID!): Boolean
  }
`;

module.exports = manufacturerSchema;