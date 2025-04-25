# Supply Chain Management System

## Core System Structure

```
├── models/
│   ├── User.js          # User accounts with role-based access
│   ├── Client.js        # Client companies with orders/quotes
│   ├── Order.js         # Order lifecycle management
│   ├── Quote.js         # Quote-to-order workflow
│   ├── Product.js       # Product catalog management
│   └── Manufacturer.js  # Manufacturing partners

├── resolvers/
│   ├── clientResolver.js    # Client CRUD operations
│   ├── orderResolver.js     # Order status transitions
│   ├── quoteResolver.js     # Quote approval workflow
│   └── userResolver.js      # User management & auth

├── schemas/              # GraphQL type definitions
├── seed.js               # Base data generation
└── server.js            # Apollo Server entry point
```

## Core Models Architecture

### User Model (models/User.js)
```javascript
{
  name: String!,
  email: String! @unique,
  passwordHash: String!,
  role: String! enum: ['admin', 'sales', 'purchaser', 'client'],
  permissions: [String],
  phone: String,
  unreadNotificationsCount: Number
}
```

### Order Model (models/Order.js)
```javascript
{
  status: String! enum: [
    'order_pending',
    'admin_review',
    'manufacturer_confirmation',
    'in_production',
    'shipped',
    'delivered'
  ],
  client: { type: ObjectId, ref: 'Client' },
  products: [{
    productId: ObjectId,
    name: String,
    quantity: Number,
    unitPrice: Number
  }],
  assignedPurchaser: { type: ObjectId, ref: 'User' },
  trackingNumber: String
}
```

### Quote Model (models/Quote.js)
```javascript
{
  status: String! enum: [
    'quote_created',
    'purchaser_review',
    'approved',
    'rejected'
  ],
  products: [{
    productId: ObjectId,
    name: String,
    quantity: Number,
    unitPrice: Number
  }],
  margins: {
    suggestedPrice: Number,
    purchasePrice: Number
  },
  commissionRate: Number
}
```

## Resolver Patterns

### Order Resolver (resolvers/orderResolver.js)
```javascript
{
  Query: {
    getOrder: (_, { id }) => Order.findById(id).populate(...),
    getOrders: (_, { userId, role }) => {
      // Role-based filtering
      if (role === 'sales') {
        // Sales rep's clients' orders
      }
    }
  },
  Mutation: {
    createOrder: (_, { input }) => { ... },
    updateOrderStatus: (_, { id, status }) => {
      // Status transition logic
    }
  }
}
```

### Quote Resolver (resolvers/quoteResolver.js)
```javascript
{
  Mutation: {
    createQuote: (_, { input }) => {
      // Auto-set status based on creator role
    },
    approveQuote: (_, { id }) => {
      // Status validation and update
    },
    assignPurchaser: (_, { quoteId, userId }) => {
      // Permission checks
    }
  }
}
```

## Data Seeding
```bash
# Generate test data with relationships
node seed_2.js
```

## Startup
```bash
npm install
node server.js
```
