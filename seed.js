require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { faker } = require('@faker-js/faker');

// Import models
const User = require('./models/User');
const Client = require('./models/Client');
const Quote = require('./models/Quote');
const Order = require('./models/Order');
const Product = require('./models/Product'); // If you use it

// Extract ObjectId
const { Types: { ObjectId } } = mongoose;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Database connected'))
  .catch(err => console.error('❌ Database connection error:', err));

const GENERIC_PASSWORD = 'password123';

async function seedUsers() {
  console.log('🌱 Seeding Users...');
  
  // Hash the password once
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(GENERIC_PASSWORD, salt);

  // 1. Create the "Persona" Users (So you can login)
  const personas = [
    {
      name: "Super Admin",
      email: "admin@wts.com",
      role: "admin",
      passwordHash,
      phone: "+1 555 000 0001"
    },
    {
      name: "Top Sales Rep",
      email: "sales@wts.com",
      role: "sales",
      passwordHash,
      phone: "+1 555 000 0002"
    },
    {
      name: "Head Purchaser",
      email: "purchases@wts.com",
      role: "purchases", // Note: Check your enum in User.js (purchaser vs purchases)
      passwordHash,
      phone: "+1 555 000 0003"
    },
    {
      name: "Happy Client",
      email: "client@wts.com",
      role: "client",
      passwordHash,
      phone: "+1 555 000 0004"
    }
  ];

  const createdPersonas = await User.insertMany(personas);

  // 2. Create Random Users (Filler)
  const randomUsers = [];
  const roles = ['sales', 'purchases', 'admin'];
  
  for (let i = 0; i < 5; i++) {
    randomUsers.push({
      name: faker.person.fullName(),
      email: faker.internet.email(),
      passwordHash,
      role: faker.helpers.arrayElement(roles),
      phone: faker.phone.number(),
    });
  }
  
  const createdRandoms = await User.insertMany(randomUsers);
  
  return { 
    admin: createdPersonas[0], 
    sales: createdPersonas[1], 
    purchases: createdPersonas[2], 
    client: createdPersonas[3],
    all: [...createdPersonas, ...createdRandoms]
  };
}

async function seedClients(users) {
  console.log('🌱 Seeding Clients...');
  
  const salesReps = users.all.filter(u => u.role === 'sales');
  const clients = [];

  for (let i = 0; i < 10; i++) {
    clients.push({
      companyName: faker.company.name(),
      contactPerson: faker.person.fullName(),
      email: faker.internet.email(),
      phone: faker.phone.number(),
      address: faker.location.streetAddress(),
      assignedRepId: faker.helpers.arrayElement(salesReps)._id
    });
  }

  return await Client.insertMany(clients);
}

function generateProducts() {
  const numProducts = faker.number.int({ min: 1, max: 5 });
  const products = [];
  let total = 0;

  for (let i = 0; i < numProducts; i++) {
    const qty = faker.number.int({ min: 1, max: 20 });
    const price = parseFloat(faker.commerce.price({ min: 50, max: 500 }));
    const lineTotal = qty * price;
    total += lineTotal;

    products.push({
      productId: new ObjectId(), // Mock ID
      name: faker.commerce.productName(),
      quantity: qty,
      unitPrice: price,
      totalPrice: lineTotal
    });
  }

  return { products, total };
}

async function seedQuotes(clients, users) {
  console.log('🌱 Seeding Quotes...');
  const salesReps = users.all.filter(u => u.role === 'sales');
  const quotes = [];

  for (let i = 0; i < 20; i++) {
    const client = faker.helpers.arrayElement(clients);
    const { products, total } = generateProducts();

    quotes.push({
      client: client._id,
      createdBy: faker.helpers.arrayElement(salesReps)._id,
      assignedSalesRep: client.assignedRepId, // Assign to client's rep
      description: faker.lorem.sentence(),
      products: products,
      margins: {
        suggestedPrice: total * 1.3,
        purchasePrice: total * 0.8,
      },
      totalAmount: total,
      deliveryEstimate: faker.date.future(),
      status: faker.helpers.arrayElement(['quote_created', 'sales_review', 'approved', 'rejected']),
    });
  }

  await Quote.insertMany(quotes);
}

async function seedOrders(clients, users) {
  console.log('🌱 Seeding Orders...');
  const purchasers = users.all.filter(u => u.role === 'purchases'); // or 'purchases'
  const orders = [];

  for (let i = 0; i < 20; i++) {
    const client = faker.helpers.arrayElement(clients);
    const { products, total } = generateProducts();

    orders.push({
      client: client._id,
      quoteId: new ObjectId(), // Mock link
      products: products,
      description: faker.commerce.productDescription(),
      totalAmount: total,
      deliveryDate: faker.date.future(),
      trackingNumber: faker.string.alphanumeric(12).toUpperCase(),
      createdBy: client.assignedRepId, // Usually sales creates orders
      assignedPurchaser: faker.helpers.arrayElement(purchasers)._id,
      status: faker.helpers.arrayElement(['order_pending', 'in_production', 'shipped', 'delivered']),
    });
  }

  await Order.insertMany(orders);
}

// MAIN EXECUTION
async function seedAll() {
  try {
    console.log('⚠️  Dropping existing database...');
    await mongoose.connection.dropDatabase();

    const users = await seedUsers();
    const clients = await seedClients(users);
    await seedQuotes(clients, users);
    await seedOrders(clients, users);

    console.log('------------------------------------------------');
    console.log('✅ DATABASE SEEDING COMPLETED');
    console.log('------------------------------------------------');
    console.log('Login Credentials (Password: password123):');
    console.log('ADMIN:     admin@wts.com');
    console.log('SALES:     sales@wts.com');
    console.log('PURCHASES: purchases@wts.com');
    console.log('CLIENT:    client@wts.com');
    console.log('------------------------------------------------');

    mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error during seeding:', err);
    mongoose.disconnect();
  }
}

seedAll();