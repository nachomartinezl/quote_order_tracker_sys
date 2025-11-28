require('dotenv').config(); // Load environment variables
const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const jwt = require('jsonwebtoken');
const connectDB = require('./database');

// Import the merged schema and resolver
const typeDefs = require('./schemas');
const resolvers = require('./resolvers');

const app = express();

// SECRET KEY (Move this to a .env file in production)
const JWT_SECRET = process.env.JWT_SECRET || "super_secure_secret_key_change_me";

const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: ({ req }) => {
    // 1. Extract token from header
    const token = req.headers.authorization || '';
    
    // 2. Default Context (Guest)
    let userContext = { userId: null, role: null };

    // 3. Verify Token
    if (token) {
      try {
        // Remove "Bearer " prefix if present
        const cleanToken = token.replace('Bearer ', '');
        const decoded = jwt.verify(cleanToken, JWT_SECRET);
        userContext = { userId: decoded.id, role: decoded.role };
      } catch (err) {
        // Token invalid or expired - request continues as Guest
        // console.error("Invalid token"); 
      }
    }

    return userContext;
  },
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