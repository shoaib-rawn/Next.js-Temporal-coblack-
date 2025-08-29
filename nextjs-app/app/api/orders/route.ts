import { NextRequest, NextResponse } from 'next/server';
import { getMockTemporalClient } from '../../../lib/temporal-mock';
import { OrderRequest } from '../../../types';

export async function POST(request: NextRequest) {
  try {
    const body: OrderRequest = await request.json();
    
    // Validate required fields
    if (!body.productId || !body.quantity || !body.customerId || !body.customerAddress) {
      return NextResponse.json(
        { error: 'Missing required fields: productId, quantity, customerId, customerAddress' },
        { status: 400 }
      );
    }

    if (body.quantity <= 0) {
      return NextResponse.json(
        { error: 'Quantity must be greater than 0' },
        { status: 400 }
      );
    }

    const temporalClient = getMockTemporalClient();
    console.log('API: Starting workflow for order:', body);
    const workflowId = await temporalClient.startOrderWorkflow(body);
    console.log('API: Workflow started with ID:', workflowId);

    return NextResponse.json({ 
      workflowId,
      message: 'Order workflow started successfully' 
    });

  } catch (error) {
    console.error('Error starting order workflow:', error);
    return NextResponse.json(
      { error: 'Failed to start order workflow' },
      { status: 500 }
    );
  }
}
