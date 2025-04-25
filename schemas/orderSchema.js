const { gql } = require('apollo-server-express');

const orderSchema = gql`
  type Order {
    id: ID!
    client: Client!
    quote: Quote
    createdBy: User
    assignedPurchaser: User
    status: OrderStatus
    products: [OrderProduct]!
    description: String
    totalAmount: Float
    deliveryDate: String
    trackingNumber: String
    createdAt: String
    updatedAt: String
  }

  type OrderProduct {
    productId: ID
    name: String
    quantity: Int
    unitPrice: Float
    totalPrice: Float
  }

  input OrderProductInput {
    productId: ID
    name: String
    quantity: Int
    unitPrice: Float
    totalPrice: Float
  }

  enum OrderStatus {
    order_pending
    order_review
    admin_review
    manufacturer_confirmation
    in_production
    ready_to_ship
    shipped
    delivered
    completed
    canceled
  }

  type Query {
    getOrder(id: ID!): Order
    getOrders(userId: ID!, role: String!, clientId: ID): [Order]
  }

  type Mutation {
    createOrder(
      clientId: ID!,
      quoteId: ID,
      products: [OrderProductInput],
      description: String,
      totalAmount: Float,
      deliveryDate: String,
      trackingNumber: String,
      createdBy: ID,
      assignedPurchaser: ID,
    ): Order
    purchaserSubmitReview(orderId: ID!): Order
    adminApproveOrder(orderId: ID!): Order
    confirmManufacturer(orderId: ID!): Order
    markAsReadyToShip(orderId: ID!): Order
    markAsShipped(orderId: ID!): Order
    markAsDelivered(orderId: ID!): Order
    completeOrder(orderId: ID!): Order
    cancelOrder(orderId: ID!): Order
    deleteOrder(id: ID!): Boolean
  }
`;

module.exports = orderSchema;
