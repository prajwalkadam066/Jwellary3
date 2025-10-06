<?php
/**
 * Checkout Controller
 * Handles checkout process and order creation
 */

class CheckoutController {
    
    public function index() {
        try {
            // Check if cart has items
            if (empty($_SESSION['cart'])) {
                $_SESSION['error'] = "Your cart is empty";
                redirect('/cart');
                return;
            }
            
            // Calculate totals
            $cartItems = $_SESSION['cart'];
            $subtotal = 0;
            foreach ($cartItems as $item) {
                $subtotal += $item['price'] * $item['quantity'];
            }
            
            $handlingFee = 50; // ₹50 handling fee
            $total = $subtotal + $handlingFee;
            
            $data = [
                'title' => 'Checkout - ' . APP_NAME,
                'cart_items' => $cartItems,
                'subtotal' => $subtotal,
                'handling_fee' => $handlingFee,
                'total' => $total,
                'csrf_token' => csrf_token()
            ];
            
            view('checkout/index', $data);
            
        } catch (Exception $e) {
            error_log("Checkout page error: " . $e->getMessage());
            view('errors/500');
        }
    }
    
    public function process() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            redirect('/checkout');
            return;
        }
        
        if (!verify_csrf_token($_POST['csrf_token'] ?? '')) {
            $_SESSION['error'] = "Invalid request";
            redirect('/checkout');
            return;
        }
        
        // Check if cart has items
        if (empty($_SESSION['cart'])) {
            $_SESSION['error'] = "Your cart is empty";
            redirect('/cart');
            return;
        }
        
        try {
            // Validate form data
            $customerName = trim($_POST['customer_name'] ?? '');
            $customerEmail = trim($_POST['customer_email'] ?? '');
            $customerPhone = trim($_POST['customer_phone'] ?? '');
            $customerAddress = trim($_POST['customer_address'] ?? '');
            $paymentMethod = $_POST['payment_method'] ?? 'cod';
            
            $errors = [];
            if (empty($customerName)) $errors[] = "Name is required";
            if (empty($customerEmail) || !filter_var($customerEmail, FILTER_VALIDATE_EMAIL)) $errors[] = "Valid email is required";
            if (empty($customerPhone)) $errors[] = "Phone number is required";
            if (empty($customerAddress)) $errors[] = "Address is required";
            
            if (!empty($errors)) {
                $_SESSION['error'] = implode(', ', $errors);
                redirect('/checkout');
                return;
            }
            
            // Calculate totals
            $cartItems = $_SESSION['cart'];
            $subtotal = 0;
            foreach ($cartItems as $item) {
                $subtotal += $item['price'] * $item['quantity'];
            }
            
            $handlingFee = 50;
            $total = $subtotal + $handlingFee;
            
            // Create order
            $orderModel = new Order();
            $orderData = [
                'order_id' => 'ORD_' . time() . '_' . rand(1000, 9999),
                'user_id' => is_authenticated() ? $_SESSION['user_id'] : null,
                'customer_name' => $customerName,
                'customer_email' => $customerEmail,
                'customer_phone' => $customerPhone,
                'customer_address' => $customerAddress,
                'subtotal' => $subtotal,
                'handling_fee' => $handlingFee,
                'total_amount' => $total,
                'payment_method' => $paymentMethod,
                'payment_status' => $paymentMethod === 'cod' ? 'pending' : 'pending',
                'order_status' => 'confirmed'
            ];
            
            // Prepare order items
            $orderItems = [];
            foreach ($cartItems as $item) {
                $orderItems[] = [
                    'product_id' => $item['product_id'],
                    'product_name' => $item['name'],
                    'product_image' => $item['image'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['price'],
                    'total_price' => $item['price'] * $item['quantity']
                ];
            }
            
            $orderId = $orderModel->createOrder($orderData, $orderItems);
            
            // Clear cart
            $_SESSION['cart'] = [];
            
            // Redirect based on payment method
            if ($paymentMethod === 'razorpay') {
                // Redirect to Razorpay payment
                redirect('/payment?order_id=' . $orderId);
            } else {
                // COD order success
                $_SESSION['success'] = "Order placed successfully! Order ID: " . $orderData['order_id'];
                redirect('/orders');
            }
            
        } catch (Exception $e) {
            error_log("Checkout process error: " . $e->getMessage());
            $_SESSION['error'] = "Error processing order: " . $e->getMessage();
            redirect('/checkout');
        }
    }
}
?>