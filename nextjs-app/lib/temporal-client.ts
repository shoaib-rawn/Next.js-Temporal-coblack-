import { Client } from '@temporalio/client';
import { OrderRequest, OrderResult } from '../types';

export class RealTemporalClient {
  private client: Client;

  constructor() {
    this.client = new Client({
      namespace: 'default',
      connection: {
        address: 'localhost:7234', // Connect to our Docker Temporal server
      },
    });
  }

  async startOrderWorkflow(orderRequest: OrderRequest): Promise<string> {
    const workflowId = `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    console.log(`Starting real workflow: ${workflowId}`, orderRequest);
    
    try {
      const handle = await this.client.workflow.start('ProcessOrderWorkflow', {
        taskQueue: 'order-processing',
        workflowId: workflowId,
        args: [orderRequest],
      });

      console.log(`Real workflow started with ID: ${workflowId}`);
      return workflowId;
    } catch (error) {
      console.error('Error starting real workflow:', error);
      throw error;
    }
  }

  async getWorkflowResult(workflowId: string): Promise<OrderResult> {
    try {
      const handle = this.client.workflow.getHandle(workflowId);
      const result = await handle.result();
      return result as OrderResult;
    } catch (error) {
      console.error('Error getting workflow result:', error);
      throw error;
    }
  }

  async getWorkflowStatus(workflowId: string): Promise<string> {
    try {
      const handle = this.client.workflow.getHandle(workflowId);
      const status = await handle.describe();
      return status.status.name;
    } catch (error) {
      console.error('Error getting workflow status:', error);
      throw error;
    }
  }
}

// Singleton instance
let realTemporalClient: RealTemporalClient | null = null;

export function getRealTemporalClient(): RealTemporalClient {
  if (!realTemporalClient) {
    realTemporalClient = new RealTemporalClient();
    console.log('RealTemporalClient initialized');
  }
  return realTemporalClient;
}
