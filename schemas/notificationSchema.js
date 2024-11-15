const { gql } = require('apollo-server-express');

const notificationSchema = gql`
type Notification {
    id: ID!
    userId: User
    message: String
    type: NotificationType
    status: NotificationStatus
    relatedQuoteId: Quote
    createdAt: String
  }
  
  enum NotificationType {
    system
    reminder
    update
  }
  
  enum NotificationStatus {
    unread
    read
  }
  
  extend type Query {
    getNotifications(userId: ID!): [Notification]
  }
  
  extend type Mutation {
    markNotificationAsRead(id: ID!): Notification
    deleteNotification(id: ID!): Boolean
  }
  `;

  module.exports = notificationSchema;