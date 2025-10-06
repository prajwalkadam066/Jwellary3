<?php
/**
 * Admin Controller
 * Handles admin panel and phpMyAdmin-like functionality
 */

class AdminController {
    
    public function __construct() {
        // Check if user is authenticated and has admin privileges
        if (!is_authenticated() || !is_admin()) {
            if (!is_authenticated()) {
                redirect('/login?redirect=admin');
            } else {
                http_response_code(403);
                view('errors/403');
            }
            return;
        }
    }
    
    public function dashboard() {
        try {
            // Get statistics
            $productModel = new Product();
            $orderModel = new Order();
            $userModel = new User();
            
            $stats = [
                'products' => $productModel->getProductStats(),
                'orders' => $orderModel->getOrderStats(),
                'users' => $userModel->getUserStats()
            ];
            
            $data = [
                'title' => 'Admin Dashboard - ' . APP_NAME,
                'stats' => $stats
            ];
            
            view('admin/dashboard', $data);
            
        } catch (Exception $e) {
            error_log("Admin dashboard error: " . $e->getMessage());
            view('errors/500');
        }
    }
    
    public function products() {
        try {
            $productModel = new Product();
            
            // Handle form submissions
            if ($_SERVER['REQUEST_METHOD'] === 'POST') {
                $this->handleProductActions();
                return;
            }
            
            $products = $productModel->getAllProducts();
            
            $data = [
                'title' => 'Product Management - Admin',
                'products' => $products
            ];
            
            view('admin/products', $data);
            
        } catch (Exception $e) {
            error_log("Admin products error: " . $e->getMessage());
            view('errors/500');
        }
    }
    
    public function orders() {
        try {
            $orderModel = new Order();
            $orders = $orderModel->getAllOrders(100, 0);
            
            $data = [
                'title' => 'Order Management - Admin',
                'orders' => $orders
            ];
            
            view('admin/orders', $data);
            
        } catch (Exception $e) {
            error_log("Admin orders error: " . $e->getMessage());
            view('errors/500');
        }
    }
    
    public function users() {
        try {
            $userModel = new User();
            $users = $userModel->getAllUsers(100, 0);
            
            $data = [
                'title' => 'User Management - Admin',
                'users' => $users
            ];
            
            view('admin/users', $data);
            
        } catch (Exception $e) {
            error_log("Admin users error: " . $e->getMessage());
            view('errors/500');
        }
    }
    
    public function database() {
        try {
            require_once BASE_PATH . '/config/postgresql.php';
            $db = PostgreSQLConfig::getInstance();
            
            // Handle SQL execution
            $result = null;
            $error = null;
            
            if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['sql'])) {
                if (!verify_csrf_token($_POST['csrf_token'] ?? '')) {
                    $error = "Invalid CSRF token";
                } else {
                    try {
                        $sql = trim($_POST['sql']);
                        if (empty($sql)) {
                            $error = "Please enter a SQL query";
                        } else {
                            $stmt = $db->getConnection()->prepare($sql);
                            $stmt->execute();
                            
                            if (stripos($sql, 'SELECT') === 0) {
                                $result = $stmt->fetchAll();
                            } else {
                                $result = ['affected_rows' => $stmt->rowCount()];
                            }
                        }
                    } catch (Exception $e) {
                        $error = $e->getMessage();
                    }
                }
            }
            
            // Get table list and info
            $tables = $db->getTables();
            $table_info = [];
            
            foreach ($tables as $table) {
                $table_info[$table] = [
                    'row_count' => $db->getTableRowCount($table),
                    'structure' => $db->getTableStructure($table)
                ];
            }
            
            $data = [
                'title' => 'Database Management - phpMyAdmin-like Interface',
                'tables' => $tables,
                'table_info' => $table_info,
                'result' => $result,
                'error' => $error,
                'csrf_token' => csrf_token()
            ];
            
            view('admin/database', $data);
            
        } catch (Exception $e) {
            error_log("Admin database error: " . $e->getMessage());
            view('errors/500');
        }
    }
    
    private function handleProductActions() {
        if (!verify_csrf_token($_POST['csrf_token'] ?? '')) {
            $_SESSION['error'] = "Invalid CSRF token";
            return;
        }
        
        $action = $_POST['action'] ?? '';
        $productModel = new Product();
        
        switch ($action) {
            case 'create':
                try {
                    $productData = [
                        'name' => $_POST['name'],
                        'description' => $_POST['description'],
                        'price' => $_POST['price'],
                        'category_id' => $_POST['category_id'] ?: null,
                        'in_stock' => isset($_POST['in_stock']),
                        'featured' => isset($_POST['featured'])
                    ];
                    
                    $productModel->createProduct($productData);
                    $_SESSION['success'] = "Product created successfully";
                    
                } catch (Exception $e) {
                    $_SESSION['error'] = "Error creating product: " . $e->getMessage();
                }
                break;
                
            case 'update':
                try {
                    $id = (int)$_POST['id'];
                    $productData = [
                        'name' => $_POST['name'],
                        'description' => $_POST['description'],
                        'price' => $_POST['price'],
                        'category_id' => $_POST['category_id'] ?: null,
                        'in_stock' => isset($_POST['in_stock']),
                        'featured' => isset($_POST['featured'])
                    ];
                    
                    $productModel->updateProduct($id, $productData);
                    $_SESSION['success'] = "Product updated successfully";
                    
                } catch (Exception $e) {
                    $_SESSION['error'] = "Error updating product: " . $e->getMessage();
                }
                break;
                
            case 'delete':
                try {
                    $id = (int)$_POST['id'];
                    $productModel->delete($id);
                    $_SESSION['success'] = "Product deleted successfully";
                    
                } catch (Exception $e) {
                    $_SESSION['error'] = "Error deleting product: " . $e->getMessage();
                }
                break;
        }
        
        redirect('/admin/products');
    }
}
?>