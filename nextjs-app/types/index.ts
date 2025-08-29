export interface OrderRequest {
  productId: string;
  quantity: number;
  customerId: string;
  customerAddress: string;
}

export interface InventoryResult {
  available: boolean;
  reservedQuantity: number;
  unitPrice: number;
}

export interface PaymentResult {
  paymentSuccessful: boolean;
  transactionId: string;
  totalAmount: number;
}

export interface ShippingResult {
  shippingCost: number;
  estimatedDelivery: string;
  finalTotal: number;
}

export interface OrderResult {
  workflowId: string;
  status: 'RUNNING' | 'COMPLETED' | 'FAILED';
  inventoryResult?: InventoryResult;
  paymentResult?: PaymentResult;
  shippingResult?: ShippingResult;
  error?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  unitPrice: number;
  availableQuantity: number;
}

export interface WorkflowHistory {
  workflowId: string;
  events: WorkflowEvent[];
}

export interface WorkflowEvent {
  timestamp: string;
  eventType: string;
  details: any;
}


