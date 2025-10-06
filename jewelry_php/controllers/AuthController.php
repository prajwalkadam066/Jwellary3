<?php
/**
 * Authentication Controller
 * Handles user login, registration, and authentication
 */

class AuthController {
    
    public function login() {
        // If already logged in, redirect to appropriate page
        if (is_authenticated()) {
            $redirect = $_GET['redirect'] ?? (is_admin() ? '/admin' : '/');
            redirect($redirect);
            return;
        }
        
        $error = null;
        
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $error = $this->handleLogin();
        }
        
        $data = [
            'title' => 'Login - ' . APP_NAME,
            'error' => $error,
            'redirect' => $_GET['redirect'] ?? '',
            'csrf_token' => csrf_token()
        ];
        
        view('auth/login', $data);
    }
    
    public function register() {
        if (is_authenticated()) {
            redirect('/');
            return;
        }
        
        $error = null;
        $success = null;
        
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $result = $this->handleRegistration();
            if ($result['success']) {
                $success = $result['message'];
            } else {
                $error = $result['message'];
            }
        }
        
        $data = [
            'title' => 'Register - ' . APP_NAME,
            'error' => $error,
            'success' => $success,
            'csrf_token' => csrf_token()
        ];
        
        view('auth/register', $data);
    }
    
    public function logout() {
        // Destroy session
        session_destroy();
        session_start();
        
        redirect('/');
    }
    
    private function handleLogin() {
        if (!verify_csrf_token($_POST['csrf_token'] ?? '')) {
            return "Invalid CSRF token";
        }
        
        $email = trim($_POST['email'] ?? '');
        $password = $_POST['password'] ?? '';
        
        if (empty($email) || empty($password)) {
            return "Please enter both email and password";
        }
        
        try {
            $userModel = new User();
            $user = $userModel->verifyPassword($email, $password);
            
            if ($user) {
                // Set session variables
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['user_name'] = $user['name'];
                $_SESSION['user_email'] = $user['email'];
                $_SESSION['is_admin'] = ($user['email'] === 'admin@jewelry.com'); // Simple admin check
                
                // Redirect to appropriate page
                $redirect = $_POST['redirect'] ?? (is_admin() ? '/admin' : '/');
                redirect($redirect);
                
            } else {
                return "Invalid email or password";
            }
            
        } catch (Exception $e) {
            error_log("Login error: " . $e->getMessage());
            return "An error occurred during login";
        }
    }
    
    private function handleRegistration() {
        if (!verify_csrf_token($_POST['csrf_token'] ?? '')) {
            return ['success' => false, 'message' => "Invalid CSRF token"];
        }
        
        $name = trim($_POST['name'] ?? '');
        $email = trim($_POST['email'] ?? '');
        $password = $_POST['password'] ?? '';
        $confirm_password = $_POST['confirm_password'] ?? '';
        $phone = trim($_POST['phone'] ?? '');
        
        // Validation
        if (empty($name) || empty($email) || empty($password)) {
            return ['success' => false, 'message' => "Please fill in all required fields"];
        }
        
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'message' => "Please enter a valid email address"];
        }
        
        if (strlen($password) < 6) {
            return ['success' => false, 'message' => "Password must be at least 6 characters long"];
        }
        
        if ($password !== $confirm_password) {
            return ['success' => false, 'message' => "Passwords do not match"];
        }
        
        try {
            $userModel = new User();
            
            $userData = [
                'name' => $name,
                'email' => $email,
                'password' => $password,
                'phone' => $phone
            ];
            
            $userId = $userModel->createUser($userData);
            
            return ['success' => true, 'message' => "Registration successful! You can now log in."];
            
        } catch (Exception $e) {
            if (strpos($e->getMessage(), 'already exists') !== false) {
                return ['success' => false, 'message' => "An account with this email already exists"];
            }
            
            error_log("Registration error: " . $e->getMessage());
            return ['success' => false, 'message' => "An error occurred during registration"];
        }
    }
}
?>