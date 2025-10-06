<?php
/**
 * Order Controller
 * Handles order display and management
 */

class OrderController {
    
    public function index() {
        try {
            if (!is_authenticated()) {
                redirect('/login?redirect=orders');
                return;
            }
            
            $orderModel = new Order();
            $orders = $orderModel->getOrdersByUserId($_SESSION['user_id'], 50);
            
            $data = [
                'title' => 'My Orders - ' . APP_NAME,
                'orders' => $orders
            ];
            
            view('orders/index', $data);
            
        } catch (Exception $e) {
            error_log("Orders page error: " . $e->getMessage());
            view('errors/500');
        }
    }
    
    public function show() {
        try {
            if (!is_authenticated()) {
                redirect('/login?redirect=orders');
                return;
            }
            
            $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
            
            if (!$id) {
                redirect('/orders');
                return;
            }
            
            $orderModel = new Order();
            $order = $orderModel->getOrderById($id);
            
            if (!$order) {
                http_response_code(404);
                view('errors/404');
                return;
            }
            
            // Check if user owns this order (unless admin)
            if (!is_admin() && $order['user_id'] !== $_SESSION['user_id']) {
                http_response_code(403);
                view('errors/403');
                return;
            }
            
            $data = [
                'title' => 'Order #' . $order['order_id'] . ' - ' . APP_NAME,
                'order' => $order
            ];
            
            view('orders/show', $data);
            
        } catch (Exception $e) {
            error_log("Order show error: " . $e->getMessage());
            view('errors/500');
        }
    }
}
?>