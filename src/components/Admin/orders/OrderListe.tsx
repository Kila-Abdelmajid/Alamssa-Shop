'use client';

import React, { useEffect, useState } from 'react';
import SideBar from '../SideBar';
import { FiEye, FiX, FiCalendar, FiUser, FiShoppingBag, FiPackage, FiCheck, FiXCircle, FiClock, FiTrash2 } from 'react-icons/fi';

interface OrderItem {
  order_item_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  product_name: string;
  image: string;
}

interface Order {
  order_id: number;
  user_id: number;
  First_name: string;
  username: string;
  email: string;
  order_date: string;
  total: number;
  status: string;
  items: OrderItem[];
}

const OrdersListe = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch('/api/orders/orders?admin=true');
        if (!response.ok) {
          throw new Error('Failed to fetch orders');
        }
        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const updateStatus = async (orderId: number, newStatus: string) => {
    try {
      const response = await fetch('/api/orders/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          order_id: orderId, 
          status: newStatus 
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      setOrders(orders.map(order => 
        order.order_id === orderId ? { ...order, status: newStatus } : order
      ));
      
      if (selectedOrder && selectedOrder.order_id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating status');
    }
  };

  const deleteOrder = async (orderId: number) => {
    try {
      const response = await fetch(`/api/orders/orders?order_id=${orderId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete order');
      }

      setOrders(orders.filter(order => order.order_id !== orderId));
      
      if (selectedOrder && selectedOrder.order_id === orderId) {
        setSelectedOrder(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error deleting order');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <SideBar />
        <div className="flex-1 p-8">
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <SideBar />
        <div className="flex-1 p-8">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SideBar />
      
      <div className="flex-1 p-8 ml-56">
        <div className="max-w-6xl mx-auto">
          {/* Enhanced Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Order Management</h1>
            </div>
          </div>

         
            
          
          </div>

          {/* Enhanced Table Section */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-50 to-indigo-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold  uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold  uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold  uppercase tracking-wider">Products</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold  uppercase tracking-wider">Total</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold  uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold  uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {orders.map(order => (
                    <tr 
                      key={order.order_id} 
                      className="hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-800">{order.username}</div>
                        <div className="text-sm text-gray-600">{order.email}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {new Date(order.order_date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        <div className="flex -space-x-2">
                          {order.items.slice(0, 3).map((item, index) => (
                            <div key={item.order_item_id} className="relative">
                              <img 
                                src={item.image} 
                                alt={item.product_name} 
                                className="w-10 h-10 object-cover rounded-lg border-2 border-white shadow-sm"
                              />
                              {index === 2 && order.items.length > 3 && (
                                <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center text-white text-xs">
                                  +{order.items.length - 3}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-800">${order.total}</td>
                      <td className="px-6 py-4">
                        <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium ${
                          order.status === 'completed' 
                            ? 'bg-green-100 text-green-800 shadow-sm' 
                            : order.status === 'cancelled' 
                            ? 'bg-red-100 text-red-800 shadow-sm' 
                            : 'bg-amber-100 text-amber-800 shadow-sm'
                        }`}>
                          {order.status === 'completed' ? (
                            <FiCheck className="mr-1.5 h-4 w-4" />
                          ) : order.status === 'cancelled' ? (
                            <FiXCircle className="mr-1.5 h-4 w-4" />
                          ) : (
                            <FiClock className="mr-1.5 h-4 w-4" />
                          )}
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="text-blue-500 hover:text-white hover:bg-blue-500 transition-colors p-2 rounded-lg"
                            title="View details"
                          >
                            <FiEye className="w-5 h-5" />
                          </button>
                          
                          <button
                            onClick={async () => await deleteOrder(order.order_id)}
                            className="text-red-500 hover:text-white hover:bg-red-500 transition-colors p-2 rounded-lg"
                            title="Delete order"
                          >
                            <FiTrash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {orders.length === 0 && !loading && (
                <div className="text-center py-12 text-gray-500">
                  <FiShoppingBag className="mx-auto h-12 w-12 text-blue-300" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No orders found</h3>
                  <p className="mt-1 text-sm text-gray-500">No orders have been placed yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Enhanced Order Detail Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl border border-gray-200 overflow-hidden max-h-[90vh] flex flex-col">
              {/* Enhanced Header */}
              <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 rounded-lg">
                    <FiShoppingBag className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-white">Order #{selectedOrder.order_id}</h2>
                    <p className="text-sm text-blue-100">Order Details</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 hover:bg-blue-500/20 rounded-full transition duration-200"
                >
                  <FiX className="w-6 h-6 text-white" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="overflow-y-auto flex-1">
                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Customer Info */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100">
                      <h3 className="text-lg font-medium text-blue-800 mb-4 flex items-center gap-2">
                        <FiUser className="text-blue-500" />
                        Customer Information
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-blue-600 mb-1">Name</p>
                          <p className="text-gray-800 font-medium">{selectedOrder.First_name} ({selectedOrder.username})</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-blue-600 mb-1">Email</p>
                          <p className="text-gray-800 font-medium">{selectedOrder.email}</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Order Info */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100">
                      <h3 className="text-lg font-medium text-blue-800 mb-4 flex items-center gap-2">
                        <FiCalendar className="text-blue-500" />
                        Order Information
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-blue-600 mb-1">Order Date</p>
                          <p className="text-gray-800 font-medium">
                            {new Date(selectedOrder.order_date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-blue-600 mb-1">Order Total</p>
                          <p className="text-2xl font-bold text-gray-800">${selectedOrder.total}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-blue-600 mb-1">Status</p>
                          <div className="flex items-center gap-3">
                            <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${
                              selectedOrder.status === 'completed' 
                                ? 'bg-green-100 text-green-800' 
                                : selectedOrder.status === 'cancelled' 
                                ? 'bg-red-100 text-red-800' 
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {selectedOrder.status === 'completed' ? (
                                <FiCheck className="mr-1.5 h-4 w-4" />
                              ) : selectedOrder.status === 'cancelled' ? (
                                <FiXCircle className="mr-1.5 h-4 w-4" />
                              ) : (
                                <FiClock className="mr-1.5 h-4 w-4" />
                              )}
                              {selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}
                            </span>
                            
                            <select
                              value={selectedOrder.status}
                              onChange={(e) => updateStatus(selectedOrder.order_id, e.target.value)}
                              className="block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                            >
                              <option value="pending">Pending</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Products */}
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100">
                    <h3 className="text-lg font-medium text-blue-800 mb-4 flex items-center gap-2">
                      <FiPackage className="text-blue-500" />
                      Products ({selectedOrder.items.length})
                    </h3>
                    <div className="space-y-4">
                      {selectedOrder.items.map(item => (
                        <div key={item.order_item_id} className="flex items-center p-4 bg-white rounded-xl border border-blue-100 shadow-sm">
                          <img 
                            src={item.image} 
                            alt={item.product_name} 
                            className="w-16 h-16 object-cover rounded-lg mr-4 border border-blue-100"
                          />
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-800">{item.product_name}</h4>
                            <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-800">${item.unit_price}</p>
                            <p className="text-sm text-gray-600">${(item.unit_price * item.quantity)}</p>
                          </div>
                        </div>
                      ))}
                      
                      <div className="flex justify-between pt-4 border-t border-blue-200 mt-4">
                        <span className="font-bold text-gray-600">Subtotal</span>
                        <span className="font-bold text-gray-800">${selectedOrder.total}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Footer */}
              <div className="px-6 py-4 border-t border-blue-100 bg-blue-50 flex justify-end">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="py-2.5 px-8 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:opacity-90 transition-opacity font-medium shadow-md"
                >
                  Close Order Details
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
  );
};

export default OrdersListe;