require('dotenv').config();
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');

const User = require('./models/User');
const Client = require('./models/Client');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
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
      address: faker.location.streetAddress()
    }));
  }
  await Client.insertMany(clients);
  console.log('Clients seeded');
}

// Seed all
async function seedAll() {
  await mongoose.connection.dropDatabase();
  await seedUsers();
  await seedClients();
  mongoose.disconnect();
}

seedAll()
  .then(() => console.log('Database seeding completed'))
  .catch(err => console.error('Error during seeding:', err));
