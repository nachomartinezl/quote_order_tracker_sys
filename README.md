# Hotel Supply Chain Management API

![GraphQL](https://img.shields.io/badge/-GraphQL-E10098?logo=graphql&logoColor=white)
![MongoDB](https://img.shields.io/badge/-MongoDB-47A248?logo=mongodb&logoColor=white)
![Apollo](https://img.shields.io/badge/-Apollo%20Server-311C87?logo=apollographql&logoColor=white)

A modern GraphQL backend for managing custom hospitality product quotes, bulk orders, and supplier coordination - built for leading hotel supply companies.

## Why GraphQL for Hotel Supply?

1. **Complex Relationships**  
   Efficiently handle nested data structures:
   - Hotel Chains ↔ Multiple Properties
   - Custom Room Amenity Packages ↔ Multiple Suppliers
   - Bulk Orders ↔ Custom Manufacturing Specs

2. **Real-Time Updates**  
   Subscriptions for critical supply chain events:
   - Quote approvals
   - Order status changes
   - Shipping updates

3. **Role-Specific Data**  
   Fine-grained access control for:
   - Hotel Purchasing Managers
   - Sales Representatives
   - Manufacturing Partners
   - Logistics Coordinators

4. **Batched Operations**  
   Single request for complete order overview:
   ```graphql
   query GetOrderDetails($orderId: ID!) {
     order(id: $orderId) {
       hotelChain
       property
       customSpecs
       quote {
         approvedProducts
         pricingTiers
       }
       shipments {
         estimatedDelivery
         carrier
       }
     }
   }
   ```

## Key Features

### Hotel-Specific Functionality
- Custom bedding/amenity package quoting
- Bulk order management for hotel chains
- Multi-property delivery scheduling
- Hospitality-grade quality control workflows

### Core Capabilities
- **User Management**  
  Role-based access for hotel staff, suppliers, and partners
- **Client Portal**  
  Branded interfaces for hotel chains
- **Quote System**  
  Custom pricing tiers for volume orders
- **Order Tracking**  
  Real-time production/shipping updates
- **Product Catalog**  
  Hospitality-specific product taxonomy

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB 6+
- Redis (for caching)

### Installation
```bash
# Clone repository
git clone https://github.com/yourcompany/hotel-supply-api.git
cd hotel-supply-api

# Install dependencies
npm install

# Set up environment
cp .env.example .env
```

### Configuration
`.env` file:
```ini
MONGO_URI=mongodb://localhost:27017/hotel_supply
JWT_SECRET=your_secure_jwt_secret
APOLLO_SANDBOX_ENABLED=true
```

### Running the Server
```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm start
```

## System Architecture

```
├── models/
│   ├── User.js          # Hotel staff/supplier accounts
│   ├── Client.js        # Hotel chains/properties
│   ├── Order.js         # Bulk order management
│   ├── Quote.js         # Custom amenity packages
│   ├── Product.js       # Hospitality product catalog
│   └── Manufacturer.js  # Approved suppliers
```

## GraphQL Examples

### Sample Query: Get Pending Orders
```graphql
query GetPendingOrders($hotelChainId: ID!) {
  orders(filter: {
    status: PENDING,
    hotelChain: $hotelChainId
  }) {
    orderId
    property
    totalValue
    estimatedDelivery
    supplier {
      name
      leadTime
    }
  }
}
```

### Sample Mutation: Create Quote
```graphql
mutation CreateHotelQuote($input: QuoteInput!) {
  createQuote(input: $input) {
    id
    property
    items {
      product
      quantity
      customizations
    }
    priceBreakdown {
      volumeDiscount
      shippingCost
      total
    }
  }
}
```

## Technology Stack

| Component              | Technology                          |
|------------------------|-------------------------------------|
| API Framework          | Apollo Server 4.x                   |
| Database               | MongoDB 6+ with Mongoose ODM        |
| Authentication         | JWT with role-based permissions     |
| Data Validation        | GraphQL schema directives           |
| Caching                | Redis (query response caching)      |
| Observability          | Apollo Studio Metrics               |

## License

This project is licensed under the Hotel Supply Solutions Proprietary License - see [LICENSE.md](LICENSE.md) for details.

## Acknowledgements

- Built for the unique needs of luxury hospitality procurement
- Inspired by industry-leading hotel supply chain operators
- Security reviewed by Hospitality Technology Partners
````
