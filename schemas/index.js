
const { mergeTypeDefs } = require('@graphql-tools/merge');

// Import individual schemas
const userSchema = require('./userSchema');
const quoteSchema = require('./quoteSchema');
const orderSchema = require('./orderSchema');
const productSchema = require('./productSchema');
const manufacturerSchema = require('./manufacturerSchema');
const notificationSchema = require('./notificationSchema');
const activityLogSchema = require('./activityLogSchema');
const documentSchema = require('./documentSchema');
const clientSchema = require('./clientSchema');
const roleSchema = require('./roleSchema');
const permissionsSchema = require('./permissionsSchema');

// Merge all schemas into one
const typeDefs = mergeTypeDefs([
  userSchema,
  quoteSchema,
  orderSchema,
  productSchema,
  manufacturerSchema,
  notificationSchema,
  activityLogSchema,
  documentSchema,
  clientSchema,
  roleSchema,
  permissionsSchema,
]);

module.exports = typeDefs;
