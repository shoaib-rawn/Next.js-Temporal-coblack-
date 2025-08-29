'use client';

import React, { useState, useEffect } from 'react';
import OrderForm from './components/OrderForm';
import OrderStatus from './components/OrderStatus';
import { OrderRequest } from '../types/index';
import { getMockTemporalClient } from '../lib/temporal-mock';

export default function HomePage() {
  const [workflowId, setWorkflowId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize mock Temporal client on page load
  useEffect(() => {
    try {
      const client = getMockTemporalClient();
      console.log('Page loaded, mock Temporal client initialized');
    } catch (error) {
      console.error('Failed to initialize mock client:', error);
    }
  }, []);

  const handleOrderSubmit = async (orderRequest: OrderRequest) => {
    try {
      setIsSubmitting(true);
      setError(null);

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderRequest),
      });

      const data = await response.json();

      if (response.ok) {
        setWorkflowId(data.workflowId);
      } else {
        setError(data.error || 'Failed to start order workflow');
      }
    } catch (err) {
      setError('Network error while submitting order');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setWorkflowId(null);
    setError(null);
  };

  const handleStatusError = () => {
    // Clear workflowId when there's a status error (like workflow not found)
    setWorkflowId(null);
  };

  return (
    <div className="space-y-8">
      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
            </div>
            <div className="ml-auto pl-3">
              <div className="-mx-1.5 -my-1.5">
                <button
                  onClick={() => setError(null)}
                  className="inline-flex bg-red-50 rounded-md p-1.5 text-red-500 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-50 focus:ring-red-600"
                >
                  <span className="sr-only">Dismiss</span>
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Form */}
        <div>
          <OrderForm onSubmit={handleOrderSubmit} isLoading={isSubmitting} />
        </div>

        {/* Order Status */}
        <div>
          <OrderStatus workflowId={workflowId} onReset={handleReset} onError={handleStatusError} />
        </div>
      </div>

      {/* Business Rules */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Business Rules</h3>
        <div className="p-4 bg-blue-50 rounded-md">
          <div className="space-y-2 text-sm text-blue-700">
            <p><strong>• Inventory check:</strong> Fails if quantity &gt; 100</p>
            <p><strong>• Payment processing:</strong> 90% success rate</p>
            <p><strong>• Shipping:</strong> Free for quantity &gt;= 8, otherwise $2/item + destination adjustments (Canada, Mexico, High-Cost States, Premium States, Remote States)</p>
            <p><strong>• Workflow termination:</strong> Stops immediately if any step fails</p>
          </div>
        </div>
      </div>
    </div>
  );
}
