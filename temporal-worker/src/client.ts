import { Client } from '@temporalio/client';
import { ProcessOrderWorkflow } from './workflows/processOrder';
import { OrderRequest } from './types';

export class TemporalClient {
  private client: Client;

  constructor() {
    this.client = new Client({
      namespace: 'default',
      connection: {
        address: 'localhost:7234',
      },
    });
  }

  async startOrderWorkflow(orderRequest: OrderRequest) {
    const handle = await this.client.workflow.start(ProcessOrderWorkflow, {
      taskQueue: 'order-processing',
      workflowId: `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      args: [
        orderRequest.productId,
        orderRequest.quantity,
        orderRequest.customerId,
        orderRequest.customerAddress,
      ],
    });

    return handle.workflowId;
  }

  async getWorkflowResult(workflowId: string) {
    const handle = this.client.workflow.getHandle(workflowId);
    return await handle.result();
  }

  async getWorkflowStatus(workflowId: string) {
    const handle = this.client.workflow.getHandle(workflowId);
    const description = await handle.describe();
    return description.status;
  }
}

