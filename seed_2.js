require('dotenv').config();
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');

// Import models
const User = require('./models/User');
const Client = require('./models/Client');
const Quote = require('./models/Quote');
const Order = require('./models/Order');

// Extract ObjectId from mongoose
const { Types: { ObjectId } } = mongoose;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true })
  .then(() => console.log('Database connected'))
  .catch(err => console.error('Database connection error:', err));

// Seed Users
async function seedUsers() {
  const roles = ['admin', 'sales', 'purchaser', 'client'];
  const users = [];

  for (let i = 0; i < 10; i++) {
    users.push(new User({
      name: faker.person.fullName(),
      email: faker.internet.email(),
      passwordHash: faker.internet.password(),
      role: faker.helpers.arrayElement(roles),
      phone: faker.phone.number('+123 ### ### ####'),
      unreadNotificationsCount: faker.number.int({ min: 0, max: 10 })
    }));
  }
  await User.insertMany(users);
  console.log('Users seeded');
  return users;
}

// Seed Clients
async function seedClients(users) {
  // Filter out sales representatives from the seeded users
  const salesReps = users.filter(user => user.role === 'sales');
  
  if (salesReps.length === 0) {
    throw new Error('No sales representatives available to assign to clients.');
  }
  
  const clients = [];
  for (let i = 0; i < 5; i++) {
    clients.push(new Client({
      companyName: faker.company.name(),
      contactPerson: faker.person.fullName(),
      email: faker.internet.email(),
      phone: faker.phone.number('+987 ### ### ####'),
      address: faker.location.streetAddress(),
      assignedRepId: new ObjectId(faker.helpers.arrayElement(salesReps)._id) // Assign a random sales rep
    }));
  }
  await Client.insertMany(clients);
  console.log('Clients seeded');
  return clients;
}


// Seed Quotes
async function seedQuotes(clients, users) {
  const salesReps = users.filter(user => user.role === 'sales');
  const quotes = [];

  for (let i = 0; i < 5; i++) {
    const client = faker.helpers.arrayElement(clients);
    const quote = new Quote({
      client: new ObjectId(client._id),
      createdBy: new ObjectId(faker.helpers.arrayElement(users)._id),
      assignedSalesRep: new ObjectId(faker.helpers.arrayElement(salesReps)._id),
      description: faker.lorem.sentence(),
      products: [
        {
          productId: new ObjectId(),
          name: faker.commerce.productName(),
          quantity: faker.number.int({ min: 1, max: 20 }),
          unitPrice: faker.number.float({ min: 10, max: 100, precision: 0.01 }),
          totalPrice: faker.number.float({ min: 100, max: 1000, precision: 0.01 }),
        },
      ],
      margins: {
        suggestedPrice: faker.number.float({ min: 200, max: 400, precision: 0.01 }),
        purchasePrice: faker.number.float({ min: 150, max: 350, precision: 0.01 }),
      },
      totalAmount: faker.number.float({ min: 500, max: 2000, precision: 0.01 }),
      commissionRate: faker.number.float({ min: 5, max: 20, precision: 0.1 }),
      deliveryEstimate: faker.date.future(),
      status: faker.helpers.arrayElement(['quote_created', 'purchaser_review', 'approved']),
    });

    quotes.push(quote);
    client.quotes.push(quote._id); // Add the quote ID to the client's quotes field
  }

  await Quote.insertMany(quotes);
  console.log('Quotes seeded');

  // Save updated clients with their associated quotes
  for (const client of clients) {
    await client.save();
  }
}


// Seed Orders
async function seedOrders(clients, users) {
  const purchasers = users.filter(user => user.role === 'purchaser');
  const orders = [];

  for (let i = 0; i < 5; i++) {
    const client = faker.helpers.arrayElement(clients); // Select a random client
    const order = new Order({
      client: new ObjectId(client._id), // Link the order to the client
      quoteId: new ObjectId(), // Replace with an actual quote ID if required
      products: [
        {
          productId: new ObjectId(),
          name: faker.commerce.productName(),
          quantity: faker.number.int({ min: 1, max: 10 }),
          unitPrice: faker.number.float({ min: 20, max: 200, precision: 0.01 }),
          totalPrice: faker.number.float({ min: 200, max: 2000, precision: 0.01 }),
        },
      ],
      description: faker.lorem.sentence(),
      totalAmount: faker.number.float({ min: 500, max: 3000, precision: 0.01 }),
      deliveryDate: faker.date.future(),
      trackingNumber: faker.string.alphanumeric(10),
      createdBy: new ObjectId(faker.helpers.arrayElement(users)._id), // Created by a random user
      assignedPurchaser: new ObjectId(faker.helpers.arrayElement(purchasers)._id), // Assigned purchaser
      status: faker.helpers.arrayElement(['order_pending', 'in_production', 'completed']),
    });

    orders.push(order);
    client.orders.push(order._id); // Add the order ID to the client's orders field
  }

  await Order.insertMany(orders);
  console.log('Orders seeded');

  // Save updated clients with their associated orders
  for (const client of clients) {
    await client.save();
  }
}


// Seed all
async function seedAll() {
  await mongoose.connection.dropDatabase();
  const users = await seedUsers();
  const clients = await seedClients(users); // Pass users to seedClients
  await seedQuotes(clients, users); // Now associates quotes with clients
  await seedOrders(clients, users); // Existing logic for orders
  mongoose.disconnect();
}

seedAll()
  .then(() => console.log('Database seeding completed'))
  .catch(err => console.error('Error during seeding:', err));
