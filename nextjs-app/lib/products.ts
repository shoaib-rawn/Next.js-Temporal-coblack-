import { Product } from '../types';

export const PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    name: 'Laptop',
    description: 'High-performance laptop with latest specifications',
    unitPrice: 999.99,
    availableQuantity: 50,
  },
  {
    id: 'prod-002',
    name: 'Smartphone',
    description: 'Latest smartphone with advanced camera system',
    unitPrice: 599.99,
    availableQuantity: 100,
  },
  {
    id: 'prod-003',
    name: 'Headphones',
    description: 'Wireless noise-canceling headphones',
    unitPrice: 149.99,
    availableQuantity: 93,
  },
  {
    id: 'prod-004',
    name: 'Tablet',
    description: '10-inch tablet perfect for work and entertainment',
    unitPrice: 399.99,
    availableQuantity: 75,
  },
  {
    id: 'prod-005',
    name: 'Monitor',
    description: '27-inch 4K monitor for professional use',
    unitPrice: 299.99,
    availableQuantity: 30,
  },
];

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find(product => product.id === id);
}

export function getAllProducts(): Product[] {
  return PRODUCTS;
}


