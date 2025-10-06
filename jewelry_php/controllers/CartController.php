<?php
/**
 * Cart Controller
 * Handles shopping cart functionality
 */

class CartController {
    
    public function index() {
        try {
            $cartItems = $this->getCartItems();
            $total = $this->calculateTotal($cartItems);
            
            $data = [
                'title' => 'Shopping Cart - ' . APP_NAME,
                'cart_items' => $cartItems,
                'total' => $total,
                'csrf_token' => csrf_token()
            ];
            
            view('cart/index', $data);
            
        } catch (Exception $e) {
            error_log("Cart page error: " . $e->getMessage());
            view('errors/500');
        }
    }
    
    public function add() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            redirect('/cart');
            return;
        }
        
        if (!verify_csrf_token($_POST['csrf_token'] ?? '')) {
            $_SESSION['error'] = "Invalid request";
            redirect('/cart');
            return;
        }
        
        $product_id = (int)($_POST['product_id'] ?? 0);
        $quantity = (int)($_POST['quantity'] ?? 1);
        
        if ($product_id <= 0 || $quantity <= 0) {
            $_SESSION['error'] = "Invalid product or quantity";
            redirect('/cart');
            return;
        }
        
        try {
            // Verify product exists
            $productModel = new Product();
            $product = $productModel->getProductById($product_id);
            
            if (!$product) {
                $_SESSION['error'] = "Product not found";
                redirect('/cart');
                return;
            }
            
            if (!$product['in_stock']) {
                $_SESSION['error'] = "Product is out of stock";
                redirect('/cart');
                return;
            }
            
            // Add to cart (session-based for now)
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
            
            $_SESSION['success'] = "Product added to cart successfully";
            
        } catch (Exception $e) {
            error_log("Add to cart error: " . $e->getMessage());
            $_SESSION['error'] = "Error adding product to cart";
        }
        
        redirect('/cart');
    }
    
    public function update() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            redirect('/cart');
            return;
        }
        
        if (!verify_csrf_token($_POST['csrf_token'] ?? '')) {
            $_SESSION['error'] = "Invalid request";
            redirect('/cart');
            return;
        }
        
        $product_id = (int)($_POST['product_id'] ?? 0);
        $quantity = (int)($_POST['quantity'] ?? 0);
        
        if (!isset($_SESSION['cart'][$product_id])) {
            $_SESSION['error'] = "Product not found in cart";
            redirect('/cart');
            return;
        }
        
        if ($quantity <= 0) {
            unset($_SESSION['cart'][$product_id]);
            $_SESSION['success'] = "Product removed from cart";
        } else {
            $_SESSION['cart'][$product_id]['quantity'] = $quantity;
            $_SESSION['success'] = "Cart updated successfully";
        }
        
        redirect('/cart');
    }
    
    public function remove() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            redirect('/cart');
            return;
        }
        
        if (!verify_csrf_token($_POST['csrf_token'] ?? '')) {
            $_SESSION['error'] = "Invalid request";
            redirect('/cart');
            return;
        }
        
        $product_id = (int)($_POST['product_id'] ?? 0);
        
        if (isset($_SESSION['cart'][$product_id])) {
            unset($_SESSION['cart'][$product_id]);
            $_SESSION['success'] = "Product removed from cart";
        }
        
        redirect('/cart');
    }
    
    public function clear() {
        $_SESSION['cart'] = [];
        $_SESSION['success'] = "Cart cleared successfully";
        redirect('/cart');
    }
    
    private function getCartItems() {
        return $_SESSION['cart'] ?? [];
    }
    
    private function calculateTotal($cartItems) {
        $total = 0;
        foreach ($cartItems as $item) {
            $total += $item['price'] * $item['quantity'];
        }
        return $total;
    }
}
?>