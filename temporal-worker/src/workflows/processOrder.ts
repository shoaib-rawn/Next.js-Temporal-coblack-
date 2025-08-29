import { proxyActivities, log } from '@temporalio/workflow';
import type * as activities from '../activities';

const { checkInventoryActivity, processPaymentActivity, calculateShippingActivity } = proxyActivities<typeof activities>({
  startToCloseTimeout: '1 minute',
  retry: {
    initialInterval: '1 second',
    maximumInterval: '10 seconds',
    maximumAttempts: 3,
  },
});

export async function ProcessOrderWorkflow(
  productId: string,
  quantity: number,
  customerId: string,
  customerAddress: string
) {
  log.info('Starting ProcessOrderWorkflow', {
    productId,
    quantity,
    customerId,
    customerAddress,
  });

  try {
    // Activity 1: Check inventory
    log.info('Starting inventory check');
    const inventoryResult = await checkInventoryActivity(productId, quantity);
    
    if (!inventoryResult.available) {
      throw new Error(`Insufficient inventory for product ${productId}. Available: ${inventoryResult.reservedQuantity}, Requested: ${quantity}`);
    }
    
    log.info('Inventory check completed', inventoryResult);

    // Activity 2: Process payment
    log.info('Starting payment processing');
    const paymentResult = await processPaymentActivity(
      inventoryResult.reservedQuantity,
      inventoryResult.unitPrice,
      customerId
    );
    
    if (!paymentResult.paymentSuccessful) {
      throw new Error('Payment processing failed');
    }
    
    log.info('Payment processing completed', paymentResult);

    // Activity 3: Calculate shipping
    log.info('Starting shipping calculation');
    const shippingResult = await calculateShippingActivity(
      inventoryResult.reservedQuantity,
      paymentResult.totalAmount,
      customerAddress
    );
    
    log.info('Shipping calculation completed', shippingResult);

    // Return final result
    const finalResult = {
      workflowId: 'completed',
      status: 'COMPLETED' as const,
      inventoryResult,
      paymentResult,
      shippingResult,
    };

    log.info('ProcessOrderWorkflow completed successfully', finalResult);
    return finalResult;

  } catch (error) {
    log.error('ProcessOrderWorkflow failed', { error: error instanceof Error ? error.message : String(error) });
    
    return {
      workflowId: 'failed',
      status: 'FAILED' as const,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}


