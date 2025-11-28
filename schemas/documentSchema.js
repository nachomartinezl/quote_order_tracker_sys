const { gql } = require('apollo-server-express');

const documentSchema = gql`
  type Document {
    id: ID!
    quote: Quote
    fileName: String!
    fileType: String!
    url: String!
    uploadedBy: User
    createdAt: String
  }

  type Query {
    getDocument(id: ID!): Document
    getDocuments(quoteId: ID): [Document]
  }

  type Mutation {
    createDocument(
      quoteId: ID!,
      fileName: String!,
      fileType: String!,
      url: String!
    ): Document

    updateDocument(
      id: ID!,
      fileName: String
    ): Document

    deleteDocument(id: ID!): Boolean
  }
`;

module.exports = documentSchema;
