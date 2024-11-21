
const { mergeResolvers } = require('@graphql-tools/merge');

// Import individual resolvers
const userResolver = require('./userResolver');
const quoteResolver = require('./quoteResolver');
const orderResolver = require('./orderResolver');
const productResolver = require('./productResolver');
const manufacturerResolver = require('./manufacturerResolver');
const notificationResolver = require('./notificationResolver');
const activityLogResolver = require('./activityLogResolver');
const documentResolver = require('./documentResolver');
const clientResolver = require('./clientResolver');
const roleResolver = require('./roleResolver');
const permissionsResolver = require('./permissionsResolver');

// Merge all resolvers into one
const resolvers = mergeResolvers([
  userResolver,
  quoteResolver,
  orderResolver,
  productResolver,
  manufacturerResolver,
  notificationResolver,
  activityLogResolver,
  documentResolver,
  clientResolver,
  roleResolver,
  permissionsResolver,
]);

module.exports = resolvers;
