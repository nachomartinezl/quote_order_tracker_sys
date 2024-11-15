require('dotenv').config();
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');

// Import your models
const User = require('./models/User');
const Client = require('./models/Client');
const Quote = require('./models/Quote');
const Order = require('./models/Order');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Database connected'))
  .catch(err => console.error('Database connection error:', err));

// Seed Users with different roles
async function seedUsers() {
  const roles = ['admin', 'sales', 'purchaser', 'client', 'accountant'];
  const users = [];

  for (let i = 0; i < 10; i++) {
    users.push(new User({
      name: faker.person.fullName(),
      email: faker.internet.email(),
      passwordHash: faker.internet.password(),
      role: faker.helpers.arrayElement(roles),
      phone: faker.phone.number('+123 ### ### ####'),
      unreadNotificationsCount: faker.number.int({ min: 0, max: 10 }),
    }));
  }
  await User.insertMany(users);
  console.log('Users seeded');
}

// Seed Clients
async function seedClients() {
  const clients = [];
  for (let i = 0; i < 5; i++) {
    clients.push(new Client({
      companyName: faker.company.name(),
      contactPerson: faker.person.fullName(),
      email: faker.internet.email(),
      phone: faker.phone.number('+987 ### ### ####'),
      address: faker.location.streetAddress(),
      assignedRepId: null,
    }));
  }
  await Client.insertMany(clients);
  console.log('Clients seeded');
}

// Seed Quotes
async function seedQuotes() {
  // Fetch clients and users to use their IDs
  const clients = await Client.find();
  const users = await User.find({ role: { $in: ['sales', 'purchaser'] } });

  const quotes = [];
  for (let i = 0; i < 10; i++) {
    const randomClient = faker.helpers.arrayElement(clients);
    const randomCreatedBy = faker.helpers.arrayElement(users);
    const randomAssignedTo = faker.helpers.arrayElement(users);

    quotes.push(new Quote({
      client: randomClient ? randomClient._id : null, // Updated to use `client` instead of `clientId`
      createdBy: randomCreatedBy ? randomCreatedBy._id : null,
      assignedTo: randomAssignedTo ? randomAssignedTo._id : null,
      status: faker.helpers.arrayElement(['unclaimed', 'claimed', 'approved']),
      products: [
        {
          name: faker.commerce.product(),
          quantity: faker.number.int({ min: 10, max: 100 }),
          unitPrice: faker.number.float({ min: 10, max: 100 }),
          totalPrice: faker.number.float({ min: 100, max: 1000 })
        }
      ],
      margins: {
        suggestedPrice: faker.number.float({ min: 10, max: 200 }),
        purchasePrice: faker.number.float({ min: 5, max: 50 })
      },
      totalAmount: faker.number.float({ min: 100, max: 1000 }),
      commissionRate: 0.02,
      deliveryEstimate: faker.date.future(),
    }));
  }
  await Quote.insertMany(quotes);
  console.log('Quotes seeded');
}

// Seed Orders
async function seedOrders() {
  // Fetch quotes and clients to use their IDs
  const quotes = await Quote.find();
  const clients = await Client.find();
  const users = await User.find({ role: 'sales' });

  const orders = [];
  for (let i = 0; i < 5; i++) {
    const randomQuote = faker.helpers.arrayElement(quotes);
    const randomClient = faker.helpers.arrayElement(clients);
    const randomSalesRep = faker.helpers.arrayElement(users);

    orders.push(new Order({
      quoteId: randomQuote ? randomQuote._id : null,
      client: randomClient ? randomClient._id : null,
      salesRepId: randomSalesRep ? randomSalesRep._id : null,
      status: faker.helpers.arrayElement(['pending', 'in production', 'completed']),
      paymentStatus: faker.helpers.arrayElement(['pending', 'paid']),
      deliveryDate: faker.date.future(),
      trackingNumber: faker.string.uuid(),
    }));
  }
  await Order.insertMany(orders);
  console.log('Orders seeded');
}

// Run all seed functions
async function seedAll() {
  await mongoose.connection.dropDatabase();
  await seedUsers();
  await seedClients();
  await seedQuotes();
  await seedOrders();
  mongoose.disconnect();
}

seedAll()
  .then(() => console.log('Database seeding completed'))
  .catch(err => console.error('Error during seeding:', err));
