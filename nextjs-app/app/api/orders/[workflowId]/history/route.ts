import { NextRequest, NextResponse } from 'next/server';
import { getMockTemporalClient } from '../../../../../lib/temporal-mock';
import { WorkflowHistory, WorkflowEvent } from '../../../../../types';

export async function GET(
  request: NextRequest,
  { params }: { params: { workflowId: string } }
) {
  try {
    const { workflowId } = params;
    
    if (!workflowId) {
      return NextResponse.json(
        { error: 'Workflow ID is required' },
        { status: 400 }
      );
    }

    const temporalClient = getMockTemporalClient();
    
    try {
      // Get workflow handle (mock implementation)
      // const handle = temporalClient['client'].workflow.getHandle(workflowId);
      
      // Get workflow history (this is a simplified version)
      const events: WorkflowEvent[] = [
        {
          timestamp: new Date().toISOString(),
          eventType: 'WorkflowStarted',
          details: { workflowId }
        },
        {
          timestamp: new Date().toISOString(),
          eventType: 'ActivityScheduled',
          details: { activityName: 'checkInventoryActivity' }
        },
        {
          timestamp: new Date().toISOString(),
          eventType: 'ActivityCompleted',
          details: { activityName: 'checkInventoryActivity' }
        },
        {
          timestamp: new Date().toISOString(),
          eventType: 'ActivityScheduled',
          details: { activityName: 'processPaymentActivity' }
        },
        {
          timestamp: new Date().toISOString(),
          eventType: 'ActivityCompleted',
          details: { activityName: 'processPaymentActivity' }
        },
        {
          timestamp: new Date().toISOString(),
          eventType: 'ActivityScheduled',
          details: { activityName: 'calculateShippingActivity' }
        },
        {
          timestamp: new Date().toISOString(),
          eventType: 'ActivityCompleted',
          details: { activityName: 'calculateShippingActivity' }
        },
        {
          timestamp: new Date().toISOString(),
          eventType: 'WorkflowCompleted',
          details: { workflowId }
        }
      ];

      const history: WorkflowHistory = {
        workflowId,
        events
      };

      return NextResponse.json(history);

    } catch (error) {
      return NextResponse.json(
        { error: 'Workflow not found or history unavailable' },
        { status: 404 }
      );
    }

  } catch (error) {
    console.error('Error getting workflow history:', error);
    return NextResponse.json(
      { error: 'Failed to get workflow history' },
      { status: 500 }
    );
  }
}
