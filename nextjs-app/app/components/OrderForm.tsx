'use client';

import React, { useState } from 'react';
import { getAllProducts } from '../../lib/products';
import { OrderRequest } from '../../types';

interface OrderFormProps {
  onSubmit: (orderRequest: OrderRequest) => void;
  isLoading: boolean;
}

export default function OrderForm({ onSubmit, isLoading }: OrderFormProps) {
  const [formData, setFormData] = useState<OrderRequest>({
    productId: '',
    quantity: 1,
    customerId: '',
    customerAddress: '',
  });

  const products = getAllProducts();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.productId && formData.customerId && formData.customerAddress) {
      onSubmit(formData);
    }
  };

  const handleInputChange = (field: keyof OrderRequest, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Place New Order</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="productId" className="block text-sm font-semibold text-gray-800 mb-2">
            Product *
          </label>
          <select
            id="productId"
            value={formData.productId}
            onChange={(e) => handleInputChange('productId', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
            required
          >
            <option value="" className="text-gray-900">Select a product</option>
            {products.map((product) => (
              <option key={product.id} value={product.id} className="text-gray-900 bg-white">
                {product.name} - ${product.unitPrice} (Available: {product.availableQuantity})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="quantity" className="block text-sm font-semibold text-gray-800 mb-2">
            Quantity *
          </label>
          <input
            type="number"
            id="quantity"
            min="1"
            value={formData.quantity}
            onChange={(e) => handleInputChange('quantity', parseInt(e.target.value) || 1)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
            required
          />
        </div>

        <div>
          <label htmlFor="customerId" className="block text-sm font-semibold text-gray-800 mb-2">
            Customer ID *
          </label>
          <input
            type="text"
            id="customerId"
            value={formData.customerId}
            onChange={(e) => handleInputChange('customerId', e.target.value)}
            placeholder="Enter customer ID"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
            required
          />
        </div>

        <div>
          <label htmlFor="customerAddress" className="block text-sm font-semibold text-gray-800 mb-2">
            Shipping Address *
          </label>
          <textarea
            id="customerAddress"
            value={formData.customerAddress}
            onChange={(e) => handleInputChange('customerAddress', e.target.value)}
            placeholder="Enter shipping address"
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !formData.productId || !formData.customerId || !formData.customerAddress}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Processing...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}
