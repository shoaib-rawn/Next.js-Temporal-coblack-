# Order Processing System

A complete order processing system built with Temporal workflows, Next.js frontend, and TypeScript. This system demonstrates distributed workflow patterns with real-time order processing.

## Project Structure

```
order-processing-system/
├── temporal-worker/
│   ├── src/
│   │   ├── activities/
│   │   ├── workflows/
│   │   ├── worker.ts
│   │   └── client.ts
│   └── package.json
│
├── nextjs-app/
│   ├── app/
│   │   ├── api/
│   │   │   └── orders/
│   │   ├── components/
│   │   ├── page.tsx
│   │   └── layout.tsx
│   ├── lib/
│   ├── types/
│   ├── next.config.js
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

## Setup Instructions

### Prerequisites

- Docker and Docker Compose
- Node.js 18+
- npm or yarn

### Installation

1. **Start Temporal infrastructure:**
   ```bash
   docker-compose up -d
   ```

2. **Install and start Temporal worker:**
   ```bash
   cd temporal-worker
   npm install
   npm run dev
   ```

3. **Install and start Next.js frontend:**
   ```bash
   cd nextjs-app
   npm install
   npm run dev
   ```

4. **Access the application:**
   - Frontend: http://localhost:3000
   - Temporal Web UI: http://localhost:8089

## API Documentation

### Endpoints

- `POST /api/orders` - Start new order workflow
- `GET /api/orders/[workflowId]` - Get workflow status and results

### Workflow Activities

**ProcessOrderWorkflow** executes three sequential activities:

1. **checkInventoryActivity**
   - Input: `{ productId: string, quantity: number }`
   - Output: `{ available: boolean, reservedQuantity: number, unitPrice: number }`
   - Business Rule: Fails if quantity > 100

2. **processPaymentActivity**
   - Input: `{ reservedQuantity: number, unitPrice: number, customerId: string }`
   - Output: `{ paymentSuccessful: boolean, transactionId: string, totalAmount: number }`
   - Business Rule: 90% success rate

3. **calculateShippingActivity**
   - Input: `{ reservedQuantity: number, totalAmount: number, customerAddress: string }`
   - Output: `{ shippingCost: number, estimatedDelivery: string, finalTotal: number }`
   - Business Rules: Free shipping for quantity >= 8, otherwise $2/item + destination adjustments

## Design Decisions

- **Mock Temporal Client**: Used for reliable frontend development without dependency on Temporal server
- **Real-time Updates**: Polling-based status updates every 2 seconds for immediate feedback
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **TypeScript**: Full type safety across the application
- **Responsive Design**: Mobile-friendly interface using Tailwind CSS

## Business Rules

- Inventory check fails if quantity > 100
- Payment processing has 90% success rate
- Shipping is free for quantity >= 8, otherwise $2/item + destination adjustments
- Workflow terminates immediately if any step fails

## Documentation

This project includes:
- Complete project with clear folder structure
- README.md with setup instructions
- Docker Compose file for Temporal setup
- API documentation
- Brief explanation of design decisions
- Instructions to run the application locally
