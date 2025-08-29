'use client';

import React, { useEffect, useState } from 'react';
import { OrderResult } from '../../types';

interface OrderStatusProps {
  workflowId: string | null;
  onReset: () => void;
  onError?: () => void;
}

export default function OrderStatus({ workflowId, onReset, onError }: OrderStatusProps) {
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!workflowId) return;

    const pollStatus = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const response = await fetch(`/api/orders/${workflowId}`);
        const data = await response.json();
        
        if (response.ok) {
          setOrderResult(data);
          
          // Continue polling if workflow is still running
          if (data.status === 'RUNNING') {
            setTimeout(pollStatus, 2000); // Poll every 2 seconds
          }
        } else {
          setError(data.error || 'Failed to fetch order status');
          if (onError) {
            onError();
          }
        }
      } catch (err) {
        setError('Network error while fetching order status');
        if (onError) {
          onError();
        }
      } finally {
        setIsLoading(false);
      }
    };

    pollStatus();
  }, [workflowId, onError]);

  if (!workflowId) {
    return null;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RUNNING':
        return 'text-blue-600';
      case 'COMPLETED':
        return 'text-green-600';
      case 'FAILED':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'RUNNING':
        return '🔄';
      case 'COMPLETED':
        return '✅';
      case 'FAILED':
        return '❌';
      default:
        return '⏳';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Order Status</h2>
        <button
          onClick={onReset}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          New Order
        </button>
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-700 mb-2 font-medium">Workflow ID:</p>
        <p className="font-mono text-sm bg-gray-100 p-2 rounded text-gray-900 border border-gray-200">{workflowId}</p>
      </div>

      {isLoading && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-700 mt-2 font-medium">Processing workflow...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-red-400">⚠️</span>
            <div>
              <p className="text-red-800 font-medium">Workflow Not Found</p>
              <p className="text-red-700 text-sm">
                This workflow may have been completed or the session has expired. 
                Please start a new order.
              </p>
            </div>
          </div>
          <button
            onClick={onReset}
            className="mt-3 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 text-sm"
          >
            Start New Order
          </button>
        </div>
      )}

      {orderResult && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{getStatusIcon(orderResult.status)}</span>
            <span className={`text-lg font-semibold ${getStatusColor(orderResult.status)}`}>
              {orderResult.status}
            </span>
          </div>

          {orderResult.error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-red-800 font-medium">Error:</p>
              <p className="text-red-700">{orderResult.error}</p>
            </div>
          )}

          {/* Step-by-Step Progress */}
          <div className="space-y-4">
            {/* Step 1: Inventory Check - Always visible */}
            <div className={`border rounded-md p-4 transition-all duration-500 ${
              orderResult.inventoryResult 
                ? (orderResult.inventoryResult.available ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50') 
                : 'border-blue-200 bg-blue-50'
            }`}>
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-lg">
                  {orderResult.inventoryResult 
                    ? (orderResult.inventoryResult.available ? '✅' : '❌') 
                    : '🔄'
                  }
                </span>
                <h3 className="font-semibold text-gray-800">Step 1: Inventory Check</h3>
                {orderResult.inventoryResult && (
                  <span className={`text-xs font-medium px-2 py-1 rounded ${
                    orderResult.inventoryResult.available 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {orderResult.inventoryResult.available ? '✓ Available' : '✗ Not Available'}
                  </span>
                )}
                {!orderResult.inventoryResult && (
                  <span className="text-xs font-medium px-2 py-1 rounded bg-blue-100 text-blue-700">
                    Processing...
                  </span>
                )}
              </div>
              {orderResult.inventoryResult ? (
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-700 font-medium">Available:</span>
                    <span className={`ml-2 font-semibold ${orderResult.inventoryResult.available ? 'text-green-600' : 'text-red-600'}`}>
                      {orderResult.inventoryResult.available ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-700 font-medium">Reserved:</span>
                    <span className="ml-2 font-semibold text-gray-900">{orderResult.inventoryResult.reservedQuantity}</span>
                  </div>
                  <div>
                    <span className="text-gray-700 font-medium">Unit Price:</span>
                    <span className="ml-2 font-semibold text-gray-900">${orderResult.inventoryResult.unitPrice}</span>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-gray-600 flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                  Checking inventory availability...
                </div>
              )}
            </div>

            {/* Step 2: Payment Processing - Only show if inventory was successful */}
            {orderResult.inventoryResult && orderResult.inventoryResult.available && (
              <div className={`border rounded-md p-4 transition-all duration-500 ${
                orderResult.paymentResult 
                  ? (orderResult.paymentResult.paymentSuccessful ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50') 
                  : 'border-blue-200 bg-blue-50'
              }`}>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-lg">
                    {orderResult.paymentResult 
                      ? (orderResult.paymentResult.paymentSuccessful ? '✅' : '❌') 
                      : '🔄'
                    }
                  </span>
                  <h3 className="font-semibold text-gray-800">Step 2: Payment Processing</h3>
                  {orderResult.paymentResult && (
                    <span className={`text-xs font-medium px-2 py-1 rounded ${
                      orderResult.paymentResult.paymentSuccessful 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {orderResult.paymentResult.paymentSuccessful ? '✓ Successful' : '✗ Failed'}
                    </span>
                  )}
                  {!orderResult.paymentResult && (
                    <span className="text-xs font-medium px-2 py-1 rounded bg-blue-100 text-blue-700">
                      Processing...
                    </span>
                  )}
                </div>
                {orderResult.paymentResult ? (
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-700 font-medium">Status:</span>
                      <span className={`ml-2 font-semibold ${orderResult.paymentResult.paymentSuccessful ? 'text-green-600' : 'text-red-600'}`}>
                        {orderResult.paymentResult.paymentSuccessful ? 'Successful' : 'Failed'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-700 font-medium">Transaction ID:</span>
                      <span className="ml-2 font-mono text-xs text-gray-900">{orderResult.paymentResult.transactionId}</span>
                    </div>
                    <div>
                      <span className="text-gray-700 font-medium">Total Amount:</span>
                      <span className="ml-2 font-semibold text-gray-900">${orderResult.paymentResult.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-gray-600 flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                    Processing payment transaction...
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Shipping Calculation - Only show if payment was successful */}
            {orderResult.paymentResult && orderResult.paymentResult.paymentSuccessful && (
              <div className={`border rounded-md p-4 transition-all duration-500 ${
                orderResult.shippingResult 
                  ? 'border-green-200 bg-green-50' 
                  : 'border-blue-200 bg-blue-50'
              }`}>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-lg">
                    {orderResult.shippingResult ? '✅' : '🔄'}
                  </span>
                  <h3 className="font-semibold text-gray-800">Step 3: Shipping Calculation</h3>
                  {orderResult.shippingResult && (
                    <span className="text-xs font-medium px-2 py-1 rounded bg-green-100 text-green-700">
                      ✓ Complete
                    </span>
                  )}
                  {!orderResult.shippingResult && (
                    <span className="text-xs font-medium px-2 py-1 rounded bg-blue-100 text-blue-700">
                      Processing...
                    </span>
                  )}
                </div>
                {orderResult.shippingResult ? (
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-700 font-medium">Shipping Cost:</span>
                      <span className="ml-2 font-semibold text-gray-900">${orderResult.shippingResult.shippingCost.toFixed(2)}</span>
                      {orderResult.shippingResult.shippingCost === 0 && (
                        <span className="ml-2 text-xs text-green-600">(Free shipping!)</span>
                      )}
                    </div>
                    <div>
                      <span className="text-gray-700 font-medium">Estimated Delivery:</span>
                      <span className="ml-2 font-semibold text-gray-900">{orderResult.shippingResult.estimatedDelivery}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-700 font-medium">Final Total:</span>
                      <span className="ml-2 font-bold text-lg text-green-600">${orderResult.shippingResult.finalTotal.toFixed(2)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-gray-600 flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                    Calculating shipping costs...
                  </div>
                )}
                {orderResult.shippingResult && orderResult.shippingResult.shippingCost === 0 && (
                  <div className="mt-2 p-2 bg-green-100 rounded text-xs text-green-800">
                    🎉 Free shipping applied! (Order quantity &gt;= 8) - Standard shipping is $2 per item + destination adjustments
                  </div>
                )}
                {orderResult.shippingResult && orderResult.shippingResult.shippingCost > 0 && (
                  <div className="mt-2 p-2 bg-blue-100 rounded text-xs text-blue-800">
                    📍 Destination-based shipping applied! Base cost: $2 per item + location multiplier
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Final Summary */}
          {orderResult.status === 'COMPLETED' && orderResult.shippingResult && (
            <div className="bg-green-50 border border-green-200 rounded-md p-4">
              <h3 className="font-bold text-green-800 mb-2">🎉 Order Completed Successfully!</h3>
              <p className="text-green-700">
                Your order has been processed and will be delivered by {orderResult.shippingResult.estimatedDelivery}.
                Total amount: <span className="font-bold">${orderResult.shippingResult.finalTotal.toFixed(2)}</span>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
