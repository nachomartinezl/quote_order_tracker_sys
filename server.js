const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const connectDB = require('./database');

// Import the merged schema and resolver
const typeDefs = require('./schemas');
const resolvers = require('./resolvers');

const app = express();

// Initialize Apollo Server with merged typeDefs and resolvers
const server = new ApolloServer({
  typeDefs,
  resolvers,
});

connectDB();

async function startServer() {
  try {
    await server.start();
    server.applyMiddleware({ app });

    app.listen(4000, () => {
      console.log(`🚀 Server ready at http://localhost:4000/graphql`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
  }
}

startServer();
