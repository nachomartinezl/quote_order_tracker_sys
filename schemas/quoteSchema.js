const { gql } = require('apollo-server-express');

const quoteSchema = gql`
  type Quote {
    id: ID!
    client: Client
    createdBy: User
    assignedTo: User
    status: QuoteStatus
    products: [QuoteProduct]
    margins: Margin
    documents: [Document]
    totalAmount: Float
    commissionRate: Float
    deliveryEstimate: String
    createdAt: String
    updatedAt: String
  }

  type QuoteProduct {
    productId: ID
    name: String
    quantity: Int
    unitPrice: Float
    totalPrice: Float
  }

  type Margin {
    suggestedPrice: Float
    purchasePrice: Float
  }

  enum QuoteStatus {
    unclaimed
    claimed
    approved
    rejected
  }

  type Query {
    getQuote(id: ID!): Quote
    getQuotes: [Quote]
  }

  type Mutation {
    createQuote(
      clientId: ID!,
      products: [QuoteProductInput],
      margins: MarginInput,
      totalAmount: Float,
      commissionRate: Float,
      deliveryEstimate: String
    ): Quote
    updateQuote(
      id: ID!,
      assignedTo: ID,
      status: QuoteStatus,
      products: [QuoteProductInput],
      margins: MarginInput,
      totalAmount: Float,
      commissionRate: Float,
      deliveryEstimate: String
    ): Quote
    deleteQuote(id: ID!): Boolean
  }

  input QuoteProductInput {
    productId: ID
    name: String
    quantity: Int
    unitPrice: Float
    totalPrice: Float
  }

  input MarginInput {
    suggestedPrice: Float
    purchasePrice: Float
  }
`;

module.exports = quoteSchema;
