import { OrderRequest, OrderResult } from '../types';

// Mock Temporal client for development
export class MockTemporalClient {
  private workflows: Map<string, OrderResult> = new Map();

  async startOrderWorkflow(orderRequest: OrderRequest): Promise<string> {
    const workflowId = `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    console.log(`Starting workflow: ${workflowId}`, orderRequest);
    
    // Set initial running state
    const initialResult: OrderResult = {
      workflowId,
      status: 'RUNNING',
    };
    this.workflows.set(workflowId, initialResult);

    // Simulate workflow execution with progressive state updates
    setTimeout(async () => {
      try {
        console.log(`Processing workflow: ${workflowId} - Step 1: Inventory Check`);
        
        // Step 1: Inventory Check (2 seconds)
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const inventoryResult = {
          available: orderRequest.quantity <= 100, // Mock availability
          reservedQuantity: orderRequest.quantity,
          unitPrice: 999.99,
        };

        console.log(`Inventory result: ${inventoryResult.available ? 'Available' : 'Not Available'}`);
        
        // Update workflow with inventory result
        const inventoryUpdate: OrderResult = {
          workflowId,
          status: 'RUNNING',
          inventoryResult,
        };
        this.workflows.set(workflowId, inventoryUpdate);
        
        // If inventory not available, stop workflow
        if (!inventoryResult.available) {
          const failedResult: OrderResult = {
            workflowId,
            status: 'FAILED',
            inventoryResult,
            error: 'Inventory not available - workflow terminated',
          };
          console.log(`Workflow failed at inventory check: ${workflowId}`);
          this.workflows.set(workflowId, failedResult);
          return;
        }

        // Step 2: Payment Processing (2 seconds)
        console.log(`Processing workflow: ${workflowId} - Step 2: Payment Processing`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const paymentResult = {
          paymentSuccessful: Math.random() > 0.1, // 90% success rate
          transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          totalAmount: inventoryResult.reservedQuantity * inventoryResult.unitPrice,
        };

        console.log(`Payment result: ${paymentResult.paymentSuccessful ? 'Successful' : 'Failed'}`);
        
        // Update workflow with payment result
        const paymentUpdate: OrderResult = {
          workflowId,
          status: 'RUNNING',
          inventoryResult,
          paymentResult,
        };
        this.workflows.set(workflowId, paymentUpdate);
        
        // If payment failed, stop workflow
        if (!paymentResult.paymentSuccessful) {
          const failedResult: OrderResult = {
            workflowId,
            status: 'FAILED',
            inventoryResult,
            paymentResult,
            error: 'Payment processing failed - workflow terminated',
          };
          console.log(`Workflow failed at payment processing: ${workflowId}`);
          this.workflows.set(workflowId, failedResult);
          return;
        }

        // Step 3: Shipping Calculation (2 seconds)
        console.log(`Processing workflow: ${workflowId} - Step 3: Shipping Calculation`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Business rule: Free shipping for orders with quantity >= 8, otherwise $2 per item + destination adjustments
        const isFreeShipping = orderRequest.quantity >= 8;
        let shippingCost = isFreeShipping ? 0 : (orderRequest.quantity * 2);
        
        // Apply destination-based adjustments
        const address = orderRequest.customerAddress.toLowerCase();
        let destinationMultiplier = 1.0;
        let destinationName = 'Standard';
        
        if (address.includes('alaska') || address.includes('hawaii')) {
          destinationMultiplier = 2.5; // Remote locations
          destinationName = 'Remote (Alaska/Hawaii)';
        } else if (address.includes('canada') || address.includes('mexico')) {
          destinationMultiplier = 1.8; // International
          destinationName = 'International';
        } else if (address.includes('california') || address.includes('florida') || address.includes('texas')) {
          destinationMultiplier = 1.2; // High-cost states
          destinationName = 'High-Cost State';
        } else if (address.includes('new york') || address.includes('washington') || address.includes('massachusetts')) {
          destinationMultiplier = 1.3; // Premium states
          destinationName = 'Premium State';
        }
        
        // Apply destination multiplier (but keep free shipping free)
        if (shippingCost > 0) {
          shippingCost = Math.round(shippingCost * destinationMultiplier * 100) / 100;
        }
        // Calculate estimated delivery date (3-7 business days as per assignment)
        const deliveryDays = Math.floor(Math.random() * 5) + 3; // 3-7 days
        const estimatedDelivery = new Date();
        estimatedDelivery.setDate(estimatedDelivery.getDate() + deliveryDays);
        
        // Skip weekends to make it business days
        while (estimatedDelivery.getDay() === 0 || estimatedDelivery.getDay() === 6) {
          estimatedDelivery.setDate(estimatedDelivery.getDate() + 1);
        }
        
        const shippingResult = {
          shippingCost: shippingCost,
          estimatedDelivery: estimatedDelivery.toDateString(),
          finalTotal: paymentResult.totalAmount + shippingCost,
        };

        console.log(`Shipping result: ${isFreeShipping ? 'Free shipping (qty >= 8)' : `Standard shipping ($${shippingCost})`} - ${destinationName}`);

        const result: OrderResult = {
          workflowId,
          status: 'COMPLETED',
          inventoryResult,
          paymentResult,
          shippingResult,
        };

        console.log(`Workflow completed successfully: ${workflowId}`, result);
        this.workflows.set(workflowId, result);
      } catch (error) {
        console.error(`Workflow failed: ${workflowId}`, error);
        const failedResult: OrderResult = {
          workflowId,
          status: 'FAILED',
          error: error instanceof Error ? error.message : 'Unknown error',
        };
        this.workflows.set(workflowId, failedResult);
      }
    }, 1000); // Start workflow after 1 second

    return workflowId;
  }

  async getWorkflowResult(workflowId: string): Promise<OrderResult> {
    const result = this.workflows.get(workflowId);
    if (!result) {
      throw new Error('Workflow not found');
    }
    return result;
  }

  async getWorkflowStatus(workflowId: string): Promise<string> {
    const result = this.workflows.get(workflowId);
    if (!result) {
      throw new Error('Workflow not found');
    }
    return result.status;
  }
}

// Singleton instance with proper initialization
let mockTemporalClient: MockTemporalClient | null = null;

export function getMockTemporalClient(): MockTemporalClient {
  // Always create a fresh instance to ensure proper initialization
  if (!mockTemporalClient) {
    mockTemporalClient = new MockTemporalClient();
    console.log('MockTemporalClient initialized');
  }
  return mockTemporalClient;
}

// Force initialization on module load
getMockTemporalClient();

// Reset function for testing
export function resetMockTemporalClient(): void {
  mockTemporalClient = null;
}
