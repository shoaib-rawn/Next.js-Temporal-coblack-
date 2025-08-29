import { Activity } from '@temporalio/activity';
import { InventoryResult } from '../types';

// Mock inventory data
const INVENTORY_DATA = {
  'prod-001': { name: 'Laptop', quantity: 50, unitPrice: 999.99 },
  'prod-002': { name: 'Smartphone', quantity: 100, unitPrice: 599.99 },
  'prod-003': { name: 'Headphones', quantity: 200, unitPrice: 149.99 },
  'prod-004': { name: 'Tablet', quantity: 75, unitPrice: 399.99 },
  'prod-005': { name: 'Monitor', quantity: 30, unitPrice: 299.99 },
};

export async function checkInventoryActivity(
  productId: string,
  quantity: number
): Promise<InventoryResult> {
  console.log(`Checking inventory for product ${productId}, quantity: ${quantity}`);
  
  // Simulate some processing time
  await Activity.sleep(1000);
  
  const product = INVENTORY_DATA[productId as keyof typeof INVENTORY_DATA];
  
  if (!product) {
    throw new Error(`Product ${productId} not found`);
  }
  
  const available = product.quantity >= quantity;
  const reservedQuantity = available ? quantity : 0;
  
  console.log(`Inventory check result: available=${available}, reserved=${reservedQuantity}`);
  
  return {
    available,
    reservedQuantity,
    unitPrice: product.unitPrice,
  };
}


