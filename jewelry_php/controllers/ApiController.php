<?php
/**
 * API Controller
 * Handles REST API endpoints for the application
 */

class ApiController {
    
    public function __construct() {
        // Set JSON content type for all API responses
        header('Content-Type: application/json');
    }
    
    public function products() {
        try {
            $method = $_SERVER['REQUEST_METHOD'];
            $productModel = new Product();
            
            switch ($method) {
                case 'GET':
                    $this->getProducts($productModel);
                    break;
                case 'POST':
                    $this->createProduct($productModel);
                    break;
                case 'PUT':
                    $this->updateProduct($productModel);
                    break;
                case 'DELETE':
                    $this->deleteProduct($productModel);
                    break;
                default:
                    json_response(['error' => 'Method not allowed'], 405);
            }
            
        } catch (Exception $e) {
            error_log("API products error: " . $e->getMessage());
            json_response(['error' => 'Internal server error'], 500);
        }
    }
    
    public function categories() {
        try {
            $method = $_SERVER['REQUEST_METHOD'];
            $categoryModel = new Category();
            
            switch ($method) {
                case 'GET':
                    $this->getCategories($categoryModel);
                    break;
                default:
                    json_response(['error' => 'Method not allowed'], 405);
            }
            
        } catch (Exception $e) {
            error_log("API categories error: " . $e->getMessage());
            json_response(['error' => 'Internal server error'], 500);
        }
    }
    
    public function cart() {
        try {
            $method = $_SERVER['REQUEST_METHOD'];
            
            switch ($method) {
                case 'GET':
                    $this->getCart();
                    break;
                case 'POST':
                    $this->addToCart();
                    break;
                case 'PUT':
                    $this->updateCart();
                    break;
                case 'DELETE':
                    $this->removeFromCart();
                    break;
                default:
                    json_response(['error' => 'Method not allowed'], 405);
            }
            
        } catch (Exception $e) {
            error_log("API cart error: " . $e->getMessage());
            json_response(['error' => 'Internal server error'], 500);
        }
    }
    
    public function auth() {
        try {
            $method = $_SERVER['REQUEST_METHOD'];
            
            switch ($method) {
                case 'GET':
                    $this->getCurrentUser();
                    break;
                case 'POST':
                    $this->authenticate();
                    break;
                case 'DELETE':
                    $this->logout();
                    break;
                default:
                    json_response(['error' => 'Method not allowed'], 405);
            }
            
        } catch (Exception $e) {
            error_log("API auth error: " . $e->getMessage());
            json_response(['error' => 'Internal server error'], 500);
        }
    }
    
    public function orders() {
        try {
            $method = $_SERVER['REQUEST_METHOD'];
            $orderModel = new Order();
            
            switch ($method) {
                case 'GET':
                    $this->getOrders($orderModel);
                    break;
                case 'POST':
                    $this->createOrder($orderModel);
                    break;
                default:
                    json_response(['error' => 'Method not allowed'], 405);
            }
            
        } catch (Exception $e) {
            error_log("API orders error: " . $e->getMessage());
            json_response(['error' => 'Internal server error'], 500);
        }
    }
    
    private function getProducts($productModel) {
        $filters = [];
        if (isset($_GET['category'])) $filters['category_id'] = $_GET['category'];
        if (isset($_GET['search'])) $filters['search'] = $_GET['search'];
        if (isset($_GET['featured'])) $filters['featured'] = true;
        if (isset($_GET['limit'])) $filters['limit'] = (int)$_GET['limit'];
        
        $products = $productModel->getAllProducts($filters);
        
        json_response([
            'success' => true,
            'data' => $products,
            'count' => count($products)
        ]);
    }
    
    private function getCategories($categoryModel) {
        $categories = $categoryModel->getAllCategories();
        
        json_response([
            'success' => true,
            'data' => $categories,
            'count' => count($categories)
        ]);
    }
    
    private function getCart() {
        $cart = $_SESSION['cart'] ?? [];
        $total = 0;
        
        foreach ($cart as $item) {
            $total += $item['price'] * $item['quantity'];
        }
        
        json_response([
            'success' => true,
            'data' => [
                'items' => array_values($cart),
                'total' => $total,
                'count' => count($cart)
            ]
        ]);
    }
    
    private function addToCart() {
        $input = json_decode(file_get_contents('php://input'), true);
        
        $product_id = (int)($input['product_id'] ?? 0);
        $quantity = (int)($input['quantity'] ?? 1);
        
        if ($product_id <= 0 || $quantity <= 0) {
            json_response(['error' => 'Invalid product or quantity'], 400);
            return;
        }
        
        // Verify product exists
        $productModel = new Product();
        $product = $productModel->getProductById($product_id);
        
        if (!$product) {
            json_response(['error' => 'Product not found'], 404);
            return;
        }
        
        if (!$product['in_stock']) {
            json_response(['error' => 'Product is out of stock'], 400);
            return;
        }
        
        // Add to cart
        if (!isset($_SESSION['cart'])) {
            $_SESSION['cart'] = [];
        }
        
        if (isset($_SESSION['cart'][$product_id])) {
            $_SESSION['cart'][$product_id]['quantity'] += $quantity;
        } else {
            $_SESSION['cart'][$product_id] = [
                'product_id' => $product_id,
                'name' => $product['name'],
                'price' => $product['price'],
                'image' => $product['images'][0] ?? null,
                'quantity' => $quantity
            ];
        }
        
        json_response([
            'success' => true,
            'message' => 'Product added to cart successfully'
        ]);
    }
    
    private function getCurrentUser() {
        $user = get_current_user();
        
        json_response([
            'success' => true,
            'data' => $user,
            'isAuthenticated' => is_authenticated()
        ]);
    }
    
    private function authenticate() {
        $input = json_decode(file_get_contents('php://input'), true);
        
        $email = trim($input['email'] ?? '');
        $password = $input['password'] ?? '';
        
        if (empty($email) || empty($password)) {
            json_response(['error' => 'Email and password are required'], 400);
            return;
        }
        
        $userModel = new User();
        $user = $userModel->verifyPassword($email, $password);
        
        if ($user) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_email'] = $user['email'];
            $_SESSION['is_admin'] = ($user['email'] === 'admin@jewelry.com');
            
            json_response([
                'success' => true,
                'message' => 'Login successful',
                'user' => [
                    'id' => $user['id'],
                    'name' => $user['name'],
                    'email' => $user['email'],
                    'is_admin' => is_admin()
                ]
            ]);
        } else {
            json_response(['error' => 'Invalid email or password'], 401);
        }
    }
    
    private function logout() {
        session_destroy();
        session_start();
        
        json_response([
            'success' => true,
            'message' => 'Logout successful'
        ]);
    }
    
    private function getOrders($orderModel) {
        if (!is_authenticated()) {
            json_response(['error' => 'Authentication required'], 401);
            return;
        }
        
        if (is_admin()) {
            $orders = $orderModel->getAllOrders(100, 0);
        } else {
            $orders = $orderModel->getOrdersByUserId($_SESSION['user_id'], 50);
        }
        
        json_response([
            'success' => true,
            'data' => $orders,
            'count' => count($orders)
        ]);
    }
    
    private function createOrder($orderModel) {
        if (!is_authenticated()) {
            json_response(['error' => 'Authentication required'], 401);
            return;
        }
        
        $input = json_decode(file_get_contents('php://input'), true);
        
        // Validate required fields
        $required = ['customer_name', 'customer_email', 'customer_phone', 'customer_address', 'items'];
        foreach ($required as $field) {
            if (empty($input[$field])) {
                json_response(['error' => "Field '$field' is required"], 400);
                return;
            }
        }
        
        try {
            $orderData = [
                'order_id' => 'ORD_' . time() . '_' . rand(1000, 9999),
                'user_id' => $_SESSION['user_id'],
                'customer_name' => $input['customer_name'],
                'customer_email' => $input['customer_email'],
                'customer_phone' => $input['customer_phone'],
                'customer_address' => $input['customer_address'],
                'subtotal' => $input['subtotal'],
                'total_amount' => $input['total_amount'],
                'payment_method' => $input['payment_method'] ?? 'cod'
            ];
            
            $orderId = $orderModel->createOrder($orderData, $input['items']);
            
            // Clear cart after successful order
            $_SESSION['cart'] = [];
            
            json_response([
                'success' => true,
                'message' => 'Order created successfully',
                'order_id' => $orderId
            ]);
            
        } catch (Exception $e) {
            json_response(['error' => 'Error creating order: ' . $e->getMessage()], 500);
        }
    }
}
?>