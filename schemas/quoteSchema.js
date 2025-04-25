  const { gql } = require('apollo-server-express');

  const quoteSchema = gql`
    type Quote {
      id: ID!
      client: Client
      description: String
      createdBy: User
      assignedSalesRep: User
      assignedPurchaser: User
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
      quote_created
      purchaser_review
      admin_review
      sales_review
      client_confirmation
      final_admin_approval
      approved
      rejected
      canceled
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

    type Query {
      getQuote(id: ID!): Quote
      getQuotes(userId: ID!, role: String!, clientId: ID): [Quote]
    }

    type Mutation {
      createQuote(
        clientId: ID!,
        description: String,
        products: [QuoteProductInput],
        margins: MarginInput,
        totalAmount: Float,
        commissionRate: Float,
        deliveryEstimate: String,
        assignedSalesRep: ID,
        assignedPurchaser: ID,
      ): Quote
      assignSalesRep(quoteId: ID!, userId: ID!): Quote
      assignPurchaser(quoteId: ID!, userId: ID!): Quote
      claimQuoteByPurchaser(quoteId: ID!): Quote
      purchaserReviewCompleted(quoteId: ID!): Quote
      adminApproveForSalesReview(quoteId: ID!): Quote
      clientConfirmation(quoteId: ID!): Quote
      confirmQuoteByAdmin(quoteId: ID!): Quote
      rejectQuote(quoteId: ID!, reason: String): Quote
      cancelQuote(quoteId: ID!): Quote
      deleteQuote(id: ID!): Boolean
    }
  `;

  module.exports = quoteSchema;
