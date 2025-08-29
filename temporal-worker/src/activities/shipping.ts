import { Activity } from '@temporalio/activity';
import { ShippingResult } from '../types';

export async function calculateShippingActivity(
  reservedQuantity: number,
  totalAmount: number,
  customerAddress: string
): Promise<ShippingResult> {
  console.log(`Calculating shipping for quantity: ${reservedQuantity}, totalAmount: ${totalAmount}, address: ${customerAddress}`);
  
  // Simulate some processing time
  await Activity.sleep(800);
  
  // Calculate shipping cost based on quantity AND destination (assignment requirement)
  let shippingCost = 0;
  
  // Base shipping cost based on quantity
  if (reservedQuantity >= 8) {
    // Free shipping for orders with quantity >= 8
    shippingCost = 0;
  } else {
    // $2 per item for quantities < 8
    shippingCost = reservedQuantity * 2;
  }
  
  // Apply destination-based adjustments
  const address = customerAddress.toLowerCase();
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
  
  const finalTotal = totalAmount + shippingCost;
  
  console.log(`Shipping calculated: cost=${shippingCost}, destination=${destinationName}, delivery=${estimatedDelivery.toDateString()}, finalTotal=${finalTotal}`);
  
  return {
    shippingCost,
    estimatedDelivery: estimatedDelivery.toDateString(),
    finalTotal,
  };
}
