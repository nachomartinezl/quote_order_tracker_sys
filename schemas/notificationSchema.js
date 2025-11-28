const { gql } = require('apollo-server-express');

const notificationSchema = gql`
  type Notification {
    id: ID!
    user: User
    message: String
    type: NotificationType
    status: NotificationStatus
    relatedQuote: Quote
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

  type Query {
    getNotifications: [Notification]
    getNotification(id: ID!): Notification
  }

  type Mutation {
    createNotification(
      userId: ID!,
      message: String!,
      type: NotificationType!,
      relatedQuoteId: ID
    ): Notification

    updateNotificationStatus(
      id: ID!,
      status: NotificationStatus!
    ): Notification

    deleteNotification(id: ID!): Boolean
  }
`;

module.exports = notificationSchema;
