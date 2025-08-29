import { Worker } from '@temporalio/worker';
import * as activities from './activities';
import { ProcessOrderWorkflow } from './workflows/processOrder';

async function run() {
  const worker = await Worker.create({
    workflowsPath: require.resolve('./workflows'),
    activities,
    taskQueue: 'order-processing',
    connection: {
      address: 'localhost:7234',
    },
  });

  console.log('Worker started. Listening for tasks...');
  await worker.run();
}

run().catch((err) => {
  console.error('Worker error:', err);
  process.exit(1);
});

