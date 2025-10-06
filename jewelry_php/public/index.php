<?php
/**
 * Main Entry Point for Jewelry E-commerce Application
 * Handles routing and request dispatching
 */

require_once __DIR__ . '/../config/app.php';

// Simple router
$request_uri = $_SERVER['REQUEST_URI'];
$path = parse_url($request_uri, PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

// Remove base path if needed
$path = ltrim($path, '/');

// Route definitions
$routes = [
    // Frontend routes
    '' => ['HomeController', 'index'],
    'home' => ['HomeController', 'index'],
    'products' => ['ProductController', 'index'],
    'product' => ['ProductController', 'show'],
    'categories' => ['CategoryController', 'index'],
    'category' => ['CategoryController', 'show'],
    'cart' => ['CartController', 'index'],
    'cart/add' => ['CartController', 'add'],
    'cart/update' => ['CartController', 'update'],
    'cart/remove' => ['CartController', 'remove'],
    'checkout' => ['CheckoutController', 'index'],
    'checkout/process' => ['CheckoutController', 'process'],
    'payment' => ['PaymentController', 'index'],
    'payment/verify' => ['PaymentController', 'verify'],
    'payment/cancel' => ['PaymentController', 'cancel'],
    'orders' => ['OrderController', 'index'],
    'orders/show' => ['OrderController', 'show'],
    'login' => ['AuthController', 'login'],
    'register' => ['AuthController', 'register'],
    'logout' => ['AuthController', 'logout'],
    
    // Admin routes
    'admin' => ['AdminController', 'dashboard'],
    'admin/products' => ['AdminController', 'products'],
    'admin/orders' => ['AdminController', 'orders'],
    'admin/users' => ['AdminController', 'users'],
    'admin/database' => ['AdminController', 'database'],
    
    // API routes
    'api/products' => ['ApiController', 'products'],
    'api/categories' => ['ApiController', 'categories'],
    'api/cart' => ['ApiController', 'cart'],
    'api/auth' => ['ApiController', 'auth'],
    'api/orders' => ['ApiController', 'orders']
];

// Handle the request
try {
    // Match route
    $route_found = false;
    
    foreach ($routes as $route => $handler) {
        if ($path === $route || ($route !== '' && strpos($path, $route) === 0)) {
            $route_found = true;
            $controller_name = $handler[0];
            $method_name = $handler[1];
            
            // Load controller
            require_once BASE_PATH . '/controllers/' . $controller_name . '.php';
            
            $controller = new $controller_name();
            
            if (method_exists($controller, $method_name)) {
                $controller->$method_name();
            } else {
                throw new Exception("Method $method_name not found in $controller_name");
            }
            break;
        }
    }
    
    if (!$route_found) {
        // 404 Not Found
        http_response_code(404);
        view('errors/404');
    }
    
} catch (Exception $e) {
    // Error handling
    error_log($e->getMessage());
    http_response_code(500);
    
    if (getenv('APP_ENV') === 'development') {
        echo "<h1>Error: " . $e->getMessage() . "</h1>";
        echo "<pre>" . $e->getTraceAsString() . "</pre>";
    } else {
        view('errors/500');
    }
}
?>