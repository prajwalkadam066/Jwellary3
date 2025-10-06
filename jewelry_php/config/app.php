<?php
/**
 * Application Configuration
 * Main configuration file for Jewelry E-commerce PHP Application
 */

// Application settings
define('APP_NAME', 'Mrugaya Jewelry');
define('APP_VERSION', '1.0.0');
define('APP_URL', getenv('REPL_URL') ?: 'http://localhost:5000');
define('BASE_PATH', dirname(__DIR__));

// Database configuration
define('DB_HOST', getenv('PGHOST') ?: 'localhost');
define('DB_PORT', getenv('PGPORT') ?: 5432);
define('DB_NAME', getenv('PGDATABASE') ?: 'jewelry_shop');
define('DB_USER', getenv('PGUSER') ?: 'root');
define('DB_PASS', getenv('PGPASSWORD') ?: '');
define('DATABASE_URL', getenv('DATABASE_URL'));

// Security settings
define('JWT_SECRET', getenv('JWT_SECRET'));
define('SESSION_LIFETIME', 86400); // 24 hours

// Payment settings
define('RAZORPAY_KEY_ID', getenv('RAZORPAY_KEY_ID'));
define('RAZORPAY_SECRET_KEY', getenv('RAZORPAY_SECRET_KEY'));

// Error reporting
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Session configuration
session_start();

// Include database configuration
require_once BASE_PATH . '/config/mysql.php';

// Autoloader function
spl_autoload_register(function ($class) {
    $directories = [
        BASE_PATH . '/models/',
        BASE_PATH . '/controllers/',
        BASE_PATH . '/services/',
        BASE_PATH . '/config/'
    ];
    
    foreach ($directories as $directory) {
        $file = $directory . $class . '.php';
        if (file_exists($file)) {
            require_once $file;
            return;
        }
    }
});

// Helper functions
function view($template, $data = []) {
    extract($data);
    $file = BASE_PATH . '/views/' . $template . '.php';
    if (file_exists($file)) {
        include $file;
    } else {
        throw new Exception("View file not found: $template");
    }
}

function redirect($url) {
    header("Location: $url");
    exit;
}

function json_response($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function is_authenticated() {
    return isset($_SESSION['user_id']);
}

function is_admin() {
    return isset($_SESSION['is_admin']) && $_SESSION['is_admin'];
}

function get_current_user() {
    if (is_authenticated()) {
        return [
            'id' => $_SESSION['user_id'],
            'name' => $_SESSION['user_name'],
            'email' => $_SESSION['user_email'],
            'is_admin' => $_SESSION['is_admin'] ?? false
        ];
    }
    return null;
}

function csrf_token() {
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verify_csrf_token($token) {
    return isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}
?>