import { NextRequest, NextResponse } from 'next/server';
import { getMockTemporalClient } from '../../../../lib/temporal-mock';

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
    console.log('API: Getting workflow result for:', workflowId);
    
    const result = await temporalClient.getWorkflowResult(workflowId);
    console.log('API: Workflow result:', result);

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error getting workflow result:', error);
    
    // If workflow not found, return appropriate error
    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to get workflow result' },
      { status: 500 }
    );
  }
}
