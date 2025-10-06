import React, { useEffect, useState } from 'react';
import { CheckCircle, Download, ArrowLeft, Package, Truck, Clock, MapPin, CreditCard, Calendar } from 'lucide-react';
import { getOrderDetails, formatAmount } from '../services/razorpayService';
import { OrderData } from '../types/payment';
import { useAuth } from '../context/NewAuthContext';

interface Order {
  orderId: string;
  date: string;
  status: string;
  payment: {
    method: string;
    status: string;
    totalAmount: string;
    currency: string;
  };
  customerInfo: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  items: Array<{
    productId: number;
    productName: string;
    price: string;
    quantity: number;
    image: string;
  }>;
}

const PaymentSuccess: React.FC = () => {
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [fullOrderData, setFullOrderData] = useState<Order | null>(null);
  const [isVerifying, setIsVerifying] = useState(true);
  const [transactionDetails, setTransactionDetails] = useState<any>(null);
  const { user } = useAuth();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderId');
    
    if (orderId) {
      loadOrderDetails(orderId);
    }
  }, []);

  const loadOrderDetails = async (orderId: string) => {
    try {
      // Get local order data first
      const order = getOrderDetails(orderId);
      setOrderData(order);
      
      // Get transaction details from URL parameters
      const urlParams = new URLSearchParams(window.location.search);
      const paymentId = urlParams.get('paymentId') || urlParams.get('razorpay_payment_id');
      const signature = urlParams.get('signature') || urlParams.get('razorpay_signature');
      
      if (paymentId) {
        setTransactionDetails({
          paymentId,
          signature,
          orderId: urlParams.get('razorpay_order_id') || orderId,
          status: 'success'
        });
      }
      
      // Fetch complete order details from API if user is available
      if (user?.email) {
        const response = await fetch(`/api/users/email/${encodeURIComponent(user.email)}/orders`);
        if (response.ok) {
          const data = await response.json();
          const foundOrder = data.orders?.find((o: any) => o.orderId === orderId);
          if (foundOrder) {
            setFullOrderData(foundOrder);
          }
        }
      }
    } catch (error) {
      console.error('Order loading failed:', error);
    } finally {
      setIsVerifying(false);
    }
  };

  const downloadReceipt = () => {
    // Generate and download receipt
    if (!orderData) return;
    
    const dataStr = JSON.stringify(orderData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `receipt-${orderData.orderId}.json`;
    link.click();
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying payment...</p>
        </div>
      </div>
    );
  }

  const formatPrice = (amount: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(parseFloat(amount.replace('₹', '')));
  };

  const getDeliveryDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 7); // 7 days from now
    return date.toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Success Header */}
          <div className="bg-gradient-to-r from-green-500 to-green-600 px-8 py-12 text-center">
            <CheckCircle className="w-20 h-20 text-white mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-white mb-2">🎉 Order Successful!</h1>
            <p className="text-green-100">Payment confirmed • Order placed • Ready for processing</p>
            {(fullOrderData || orderData) && (
              <div className="mt-4 bg-white/20 rounded-lg p-3 inline-block">
                <p className="text-white font-mono text-lg">Order #{(fullOrderData?.orderId || orderData?.orderId)}</p>
                {transactionDetails && (
                  <p className="text-green-100 text-sm mt-1">
                    Transaction ID: {transactionDetails.paymentId}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Transaction Details */}
          {transactionDetails && (
            <div className="px-8 py-6 bg-gray-50 border-b">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Transaction Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4 border">
                  <div className="text-sm text-gray-600">Transaction ID</div>
                  <div className="font-mono text-sm text-gray-900 mt-1 break-all">
                    {transactionDetails.paymentId}
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 border">
                  <div className="text-sm text-gray-600">Payment Status</div>
                  <div className="text-green-600 font-medium mt-1">
                    ✓ Payment Successful
                  </div>
                </div>
                {transactionDetails.signature && (
                  <div className="md:col-span-2 bg-white rounded-lg p-4 border">
                    <div className="text-sm text-gray-600">Security Signature</div>
                    <div className="font-mono text-xs text-gray-900 mt-1 break-all">
                      {transactionDetails.signature}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Order Summary */}
          <div className="px-8 py-8">
            {(fullOrderData || orderData) && (
              <div className="mb-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <CreditCard className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <h3 className="font-medium text-gray-900 mb-1">Payment</h3>
                    <p className="text-sm text-gray-600">
                      {fullOrderData.payment.method.toUpperCase() === 'COD' ? 'Cash on Delivery' : 'Online Payment'}
                    </p>
                    <p className="text-lg font-bold text-green-600 mt-1">
                      {formatPrice(fullOrderData.payment.totalAmount)}
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <Calendar className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <h3 className="font-medium text-gray-900 mb-1">Order Date</h3>
                    <p className="text-sm text-gray-600">
                      {new Date(fullOrderData.date).toLocaleDateString('en-IN')}
                    </p>
                    <p className="text-sm text-blue-600 font-medium mt-1">
                      {fullOrderData.status.charAt(0).toUpperCase() + fullOrderData.status.slice(1)}
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <Truck className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                    <h3 className="font-medium text-gray-900 mb-1">Expected Delivery</h3>
                    <p className="text-sm text-gray-600">
                      {getDeliveryDate()}
                    </p>
                    <p className="text-sm text-amber-600 font-medium mt-1">
                      5-7 Business Days
                    </p>
                  </div>
                </div>

                {/* Delivery Address */}
                {fullOrderData.customerInfo && (
                  <div className="bg-blue-50 rounded-lg p-6 mb-6">
                    <div className="flex items-start space-x-3">
                      <MapPin className="w-6 h-6 text-blue-600 mt-1" />
                      <div>
                        <h3 className="font-medium text-blue-900 mb-2">Delivery Address</h3>
                        <div className="text-sm text-blue-800 space-y-1">
                          <p className="font-medium">{fullOrderData.customerInfo.name}</p>
                          <p>{fullOrderData.customerInfo.address}</p>
                          <p>Phone: {fullOrderData.customerInfo.phone}</p>
                          <p>Email: {fullOrderData.customerInfo.email}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Order Items */}
                {fullOrderData.items && fullOrderData.items.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">
                      Items Ordered ({fullOrderData.items.length} item{fullOrderData.items.length > 1 ? 's' : ''})
                    </h3>
                    <div className="space-y-4">
                      {fullOrderData.items.map((item, index) => (
                        <div key={index} className="flex items-center p-4 bg-gray-50 rounded-lg border">
                          <div className="flex-shrink-0">
                            <img 
                              src={item.image} 
                              alt={item.productName}
                              className="w-20 h-20 object-cover rounded-lg"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = '/placeholder-jewelry.png';
                              }}
                            />
                          </div>
                          <div className="ml-4 flex-1">
                            <h4 className="font-semibold text-gray-900 text-lg">{item.productName}</h4>
                            <div className="flex items-center justify-between mt-2">
                              <div>
                                <p className="text-sm text-gray-600">Price: <span className="font-medium">{item.price}</span></p>
                                <p className="text-sm text-gray-600">Quantity: <span className="font-medium">{item.quantity}</span></p>
                              </div>
                              <div className="text-right">
                                <p className="text-xl font-bold text-red-600">
                                  {formatPrice((parseFloat(item.price.replace('₹', '')) * item.quantity).toString())}
                                </p>
                                <p className="text-sm text-gray-500">Subtotal</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Order Progress */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 mb-8">
              <h3 className="font-semibold text-gray-900 mb-4">Order Progress</h3>
              <div className="flex items-center justify-between">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mb-2">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm font-medium text-green-700">Order Placed</p>
                  <p className="text-xs text-gray-600">Confirmed</p>
                </div>
                
                <div className="flex-1 h-1 bg-gray-200 mx-4">
                  <div className="h-full bg-yellow-400 w-1/3"></div>
                </div>
                
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center mb-2">
                    <Package className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm font-medium text-yellow-700">Processing</p>
                  <p className="text-xs text-gray-600">2-3 days</p>
                </div>
                
                <div className="flex-1 h-1 bg-gray-200 mx-4"></div>
                
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mb-2">
                    <Truck className="w-6 h-6 text-gray-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-600">Shipped</p>
                  <p className="text-xs text-gray-600">Pending</p>
                </div>
                
                <div className="flex-1 h-1 bg-gray-200 mx-4"></div>
                
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mb-2">
                    <CheckCircle className="w-6 h-6 text-gray-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-600">Delivered</p>
                  <p className="text-xs text-gray-600">{getDeliveryDate().split(',')[0]}</p>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="bg-amber-50 rounded-lg p-6 mb-8">
              <div className="flex items-start space-x-3">
                <Clock className="w-6 h-6 text-amber-600 mt-1" />
                <div>
                  <h3 className="font-medium text-amber-900 mb-2">What happens next?</h3>
                  <ul className="text-sm text-amber-800 space-y-2">
                    <li className="flex items-start space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                      <span>Order confirmation email sent to your registered email</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <Clock className="w-4 h-4 text-amber-600 mt-0.5" />
                      <span>Your jewelry will be carefully packaged within 2-3 business days</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <Truck className="w-4 h-4 text-blue-600 mt-0.5" />
                      <span>You'll receive tracking information once shipped</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <Package className="w-4 h-4 text-purple-600 mt-0.5" />
                      <span>Expected delivery: 5-7 business days</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={downloadReceipt}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <Download className="w-5 h-5" />
                <span>Download Receipt</span>
              </button>
              
              <button
                onClick={() => window.location.href = '/orders'}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <Package className="w-5 h-5" />
                <span>View All Orders</span>
              </button>
              
              <button
                onClick={() => window.location.href = '/'}
                className="flex-1 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Continue Shopping</span>
              </button>
            </div>
          </div>
        </div>

        {/* Support Information */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 mb-2">Need help with your order?</p>
          <p className="text-sm text-gray-500">
            Contact us at <a href="mailto:support@mrugaya.com" className="text-red-600 hover:underline">support@mrugaya.com</a> or call +91-900-000-0000
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;