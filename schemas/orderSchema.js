
const { gql } = require('apollo-server-express');

const orderSchema = gql`
  type Order {
    id: ID!
    quoteId: Quote
    clientId: Client
    salesRepId: User
    status: OrderStatus
    paymentStatus: PaymentStatus
    deliveryDate: String
    trackingNumber: String
    createdAt: String
    updatedAt: String
  }

  enum OrderStatus {
    pending
    in_production
    completed
    delivered
  }

  enum PaymentStatus {
    pending
    paid
  }

  type Query {
    getOrder(id: ID!): Order
    getOrders: [Order]
  }

  type Mutation {
    createOrder(quoteId: ID!, clientId: ID!, salesRepId: ID, status: OrderStatus, paymentStatus: PaymentStatus, deliveryDate: String, trackingNumber: String): Order
    updateOrder(id: ID!, status: OrderStatus, paymentStatus: PaymentStatus, deliveryDate: String, trackingNumber: String): Order
    deleteOrder(id: ID!): Boolean
  }
`;

module.exports = orderSchema;
