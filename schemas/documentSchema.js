const { gql } = require('apollo-server-express');

const documentSchema = gql`
type Document {
    id: ID!
    quoteId: Quote
    fileName: String!
    fileType: String!
    url: String!
    uploadedBy: User
    createdAt: String
  }
  
  extend type Query {
    getDocument(id: ID!): Document
    getDocuments: [Document]
  }
  
  extend type Mutation {
    createDocument(input: CreateDocumentInput!): Document
    deleteDocument(id: ID!): Boolean
  }
  
  input CreateDocumentInput {
    quoteId: ID
    fileName: String!
    fileType: String!
    url: String!
    uploadedBy: ID
  }
  `;  

  module.exports = documentSchema;