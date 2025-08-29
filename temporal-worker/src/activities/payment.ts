import { Activity } from '@temporalio/activity';
import { PaymentResult } from '../types';

export async function processPaymentActivity(
  reservedQuantity: number,
  unitPrice: number,
  customerId: string
): Promise<PaymentResult> {
  console.log(`Processing payment for customer ${customerId}, quantity: ${reservedQuantity}, unitPrice: ${unitPrice}`);
  
  // Simulate some processing time
  await Activity.sleep(1500);
  
  const totalAmount = reservedQuantity * unitPrice;
  
  // Simulate payment processing with 90% success rate
  const paymentSuccessful = Math.random() > 0.1;
  
  if (!paymentSuccessful) {
    console.log('Payment processing failed');
    throw new Error('Payment processing failed - insufficient funds or network error');
  }
  
  // Generate a mock transaction ID
  const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  
  console.log(`Payment successful: transactionId=${transactionId}, totalAmount=${totalAmount}`);
  
  return {
    paymentSuccessful: true,
    transactionId,
    totalAmount,
  };
}


