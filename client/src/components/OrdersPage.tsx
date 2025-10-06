import React, { useState, useEffect } from 'react';
import { Package, Calendar, Truck, CheckCircle, Clock, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/NewAuthContext';
import { useLocation } from 'wouter';

interface Order {
  id: string;
  orderId: string;
  totalAmount: string;
  orderStatus: string;
  createdAt: string;
  paymentMethod?: string;
  items?: {
    productId: number;
    productName: string;
    price: string;
    quantity: number;
    image: string;
  }[];
  customerInfo?: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
}

const OrdersPage: React.FC = () => {
  const { user: authUser, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }
    loadOrders();
  }, [isAuthenticated, authUser]);

  const loadOrders = async () => {
    if (!authUser) return;
    
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');
      const headers: HeadersInit = { 'Content-Type': 'application/json' };
      
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch('/api/users/me/orders', {
        credentials: 'include',
        headers
      });
      
      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
      } else if (response.status === 401) {
        setLocation('/login');
        return;
      } else {
        setError('Failed to load orders');
      }
    } catch (err) {
      console.error('Error loading orders:', err);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (amount: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(parseFloat(amount));
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'shipped':
        return <Truck className="w-5 h-5 text-blue-600" />;
      case 'processing':
        return <Package className="w-5 h-5 text-yellow-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <button
              onClick={() => setLocation('/')}
              className="flex items-center text-gray-600 hover:text-red-600 transition-colors duration-200 mr-4"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Shopping
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
              <p className="text-gray-600 mt-1">Track your jewelry orders</p>
            </div>
          </div>
        </div>

        {/* Orders Content */}
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-600">{error}</p>
            <button 
              onClick={loadOrders}
              className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h3>
            <p className="text-gray-600 mb-6">Start shopping to see your orders here!</p>
            <button
              onClick={() => setLocation('/')}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6">
                  {/* Order Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                    <div className="mb-2 sm:mb-0">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Order #{order.orderId}
                      </h3>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm text-gray-600">
                          Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                        {order.paymentMethod && (
                          <p className="text-sm text-gray-600">
                            Payment: <span className="font-medium text-gray-800">
                              {order.paymentMethod.toUpperCase() === 'COD' ? 'Cash on Delivery' : 'Online Payment'}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-xl font-bold text-gray-900">
                        {formatPrice(order.totalAmount)}
                      </p>
                      <div className="flex items-center justify-end mt-1">
                        {getStatusIcon(order.orderStatus)}
                        <span className={`ml-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.orderStatus)}`}>
                          {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Customer Info (if available) */}
                  {order.customerInfo && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <h4 className="font-medium text-gray-900 mb-2">Delivery Details</h4>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p><strong>Name:</strong> {order.customerInfo.name}</p>
                        <p><strong>Phone:</strong> {order.customerInfo.phone}</p>
                        <p><strong>Address:</strong> {order.customerInfo.address}</p>
                      </div>
                    </div>
                  )}

                  {/* Order Items (if available) */}
                  {order.items && order.items.length > 0 && (
                    <div className="border-t pt-4">
                      <h4 className="font-medium text-gray-900 mb-3">Items Ordered ({order.items.length} item{order.items.length > 1 ? 's' : ''})</h4>
                      <div className="grid gap-4">
                        {order.items.map((item, index) => (
                          <div key={index} className="flex items-center p-4 bg-gray-50 rounded-lg">
                            <div className="flex-shrink-0">
                              <img 
                                src={item.image} 
                                alt={item.productName}
                                className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.src = '/placeholder-jewelry.png';
                                }}
                              />
                            </div>
                            <div className="ml-4 flex-1">
                              <h5 className="font-semibold text-gray-900 text-lg">{item.productName}</h5>
                              <div className="flex items-center justify-between mt-2">
                                <div>
                                  <p className="text-sm text-gray-600">Price: <span className="font-medium text-gray-900">{item.price}</span></p>
                                  <p className="text-sm text-gray-600">Quantity: <span className="font-medium text-gray-900">{item.quantity}</span></p>
                                </div>
                                <div className="text-right">
                                  <p className="text-lg font-bold text-red-600">
                                    {formatPrice((parseFloat(item.price.replace('₹', '')) * item.quantity).toString())}
                                  </p>
                                  <p className="text-xs text-gray-500">Subtotal</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;