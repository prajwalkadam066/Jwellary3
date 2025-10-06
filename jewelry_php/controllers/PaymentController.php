<?php
/**
 * Payment Controller
 * Handles payment processing with Razorpay
 */

class PaymentController {
    
    public function index() {
        try {
            $orderId = $_GET['order_id'] ?? '';
            
            if (empty($orderId)) {
                $_SESSION['error'] = "Invalid order ID";
                redirect('/orders');
                return;
            }
            
            // Get order details
            $orderModel = new Order();
            $order = $orderModel->getOrderById((int)$orderId);
            
            if (!$order) {
                $_SESSION['error'] = "Order not found";
                redirect('/orders');
                return;
            }
            
            // Check if user owns this order
            if (!is_admin() && $order['user_id'] !== ($_SESSION['user_id'] ?? null)) {
                $_SESSION['error'] = "Access denied";
                redirect('/orders');
                return;
            }
            
            // Create Razorpay order
            $razorpayService = new RazorpayService();
            $razorpayOrder = $razorpayService->createOrder([
                'amount' => $order['total_amount'],
                'currency' => 'INR',
                'receipt' => $order['order_id'],
                'notes' => [
                    'order_id' => $order['id'],
                    'customer_name' => $order['customer_name'],
                    'customer_email' => $order['customer_email']
                ]
            ]);
            
            $data = [
                'title' => 'Payment - ' . APP_NAME,
                'order' => $order,
                'razorpay_order' => $razorpayOrder,
                'razorpay_key_id' => RAZORPAY_KEY_ID,
                'csrf_token' => csrf_token()
            ];
            
            view('payment/index', $data);
            
        } catch (Exception $e) {
            error_log("Payment page error: " . $e->getMessage());
            $_SESSION['error'] = "Error processing payment: " . $e->getMessage();
            redirect('/orders');
        }
    }
    
    public function verify() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            redirect('/orders');
            return;
        }
        
        if (!verify_csrf_token($_POST['csrf_token'] ?? '')) {
            $_SESSION['error'] = "Invalid request";
            redirect('/orders');
            return;
        }
        
        try {
            $razorpayPaymentId = $_POST['razorpay_payment_id'] ?? '';
            $razorpayOrderId = $_POST['razorpay_order_id'] ?? '';
            $razorpaySignature = $_POST['razorpay_signature'] ?? '';
            $orderId = (int)($_POST['order_id'] ?? 0);
            
            if (empty($razorpayPaymentId) || empty($razorpayOrderId) || empty($razorpaySignature) || !$orderId) {
                throw new Exception("Missing payment verification data");
            }
            
            // Verify payment signature
            $razorpayService = new RazorpayService();
            $isValid = $razorpayService->verifyPaymentSignature([
                'razorpay_payment_id' => $razorpayPaymentId,
                'razorpay_order_id' => $razorpayOrderId,
                'razorpay_signature' => $razorpaySignature
            ]);
            
            if (!$isValid) {
                throw new Exception("Invalid payment signature");
            }
            
            // Get payment details
            $payment = $razorpayService->getPayment($razorpayPaymentId);
            
            if ($payment['status'] !== 'captured') {
                throw new Exception("Payment not captured");
            }
            
            // Update order payment status
            $orderModel = new Order();
            $orderModel->updatePaymentStatus($orderId, 'completed');
            
            $_SESSION['success'] = "Payment successful! Your order has been confirmed.";
            redirect('/orders/' . $orderId);
            
        } catch (Exception $e) {
            error_log("Payment verification error: " . $e->getMessage());
            $_SESSION['error'] = "Payment verification failed: " . $e->getMessage();
            redirect('/orders');
        }
    }
    
    public function cancel() {
        $orderId = $_GET['order_id'] ?? '';
        
        if ($orderId) {
            $orderModel = new Order();
            $orderModel->updatePaymentStatus((int)$orderId, 'cancelled');
        }
        
        $_SESSION['error'] = "Payment was cancelled";
        redirect('/orders');
    }
}
?>