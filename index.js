const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const connectDB = require('./database');
const userSchema = require('./schemas/userSchema');
const clientSchema = require('./schemas/clientSchema');
const userResolver = require('./resolvers/userResolver');
const clientResolver = require('./resolvers/clientResolver');

const app = express();

const server = new ApolloServer({
  typeDefs: [userSchema, clientSchema],
  resolvers: [userResolver, clientResolver]
});

connectDB();

async function startServer() {
  await server.start();
  server.applyMiddleware({ app });

  app.listen(4000, () => {
    console.log(`🚀 Server ready at http://localhost:4000/graphql`);
  });
}

startServer();
