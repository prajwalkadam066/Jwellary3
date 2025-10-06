<?php
/**
 * User Model
 * Handles all user-related database operations
 */

require_once __DIR__ . '/BaseModel.php';

class User extends BaseModel {
    protected $table = 'users';
    
    /**
     * Get all users with pagination
     */
    public function getAllUsers(int $limit = 50, int $offset = 0): array {
        $sql = "SELECT id, name, email, phone, address, city, state, pincode, country, 
                provider, email_verified, is_active, last_login, total_orders, total_spent, 
                created_at, updated_at 
                FROM users 
                ORDER BY created_at DESC 
                LIMIT ? OFFSET ?";
        
        return $this->query($sql, [$limit, $offset]);
    }
    
    /**
     * Get user by ID (without password)
     */
    public function getUserById(int $id): ?array {
        $sql = "SELECT id, name, email, phone, address, city, state, pincode, country, 
                date_of_birth, profile_image, google_id, facebook_id, provider, provider_id,
                email_verified, is_active, last_login, total_orders, total_spent, preferences,
                created_at, updated_at 
                FROM users 
                WHERE id = ?";
        
        return $this->queryOne($sql, [$id]);
    }
    
    /**
     * Get user by email
     */
    public function getUserByEmail(string $email): ?array {
        $sql = "SELECT * FROM users WHERE email = ?";
        return $this->queryOne($sql, [$email]);
    }
    
    /**
     * Get user by OAuth provider ID
     */
    public function getUserByProvider(string $provider, string $providerId): ?array {
        $sql = "SELECT * FROM users WHERE provider = ? AND provider_id = ?";
        return $this->queryOne($sql, [$provider, $providerId]);
    }
    
    /**
     * Create new user
     */
    public function createUser(array $userData): int {
        // Validate required fields
        $requiredFields = ['name', 'email'];
        foreach ($requiredFields as $field) {
            if (empty($userData[$field])) {
                throw new InvalidArgumentException("Field '{$field}' is required");
            }
        }
        
        // Check if email already exists
        if ($this->getUserByEmail($userData['email'])) {
            throw new InvalidArgumentException("Email already exists");
        }
        
        // Set default values
        $userData['country'] = $userData['country'] ?? 'India';
        $userData['provider'] = $userData['provider'] ?? 'local';
        $userData['email_verified'] = $userData['email_verified'] ?? true;
        $userData['is_active'] = $userData['is_active'] ?? true;
        $userData['total_orders'] = $userData['total_orders'] ?? 0;
        $userData['total_spent'] = $userData['total_spent'] ?? 0;
        $userData['created_at'] = date('Y-m-d H:i:s');
        $userData['updated_at'] = date('Y-m-d H:i:s');
        
        // Hash password if provided
        if (!empty($userData['password'])) {
            $userData['password'] = password_hash($userData['password'], PASSWORD_BCRYPT);
        }
        
        return $this->create($userData);
    }
    
    /**
     * Update user
     */
    public function updateUser(int $id, array $userData): bool {
        // Remove password from update if empty
        if (isset($userData['password']) && empty($userData['password'])) {
            unset($userData['password']);
        } elseif (!empty($userData['password'])) {
            $userData['password'] = password_hash($userData['password'], PASSWORD_BCRYPT);
        }
        
        $userData['updated_at'] = date('Y-m-d H:i:s');
        return $this->update($id, $userData);
    }
    
    /**
     * Verify user password
     */
    public function verifyPassword(string $email, string $password): ?array {
        $user = $this->getUserByEmail($email);
        
        if ($user && password_verify($password, $user['password'])) {
            // Update last login
            $this->updateLastLogin($user['id']);
            
            // Remove password from returned data
            unset($user['password']);
            return $user;
        }
        
        return null;
    }
    
    /**
     * Update last login timestamp
     */
    public function updateLastLogin(int $id): bool {
        return $this->update($id, ['last_login' => date('Y-m-d H:i:s')]);
    }
    
    /**
     * Update user stats (orders and spending)
     */
    public function updateUserStats(int $id, int $totalOrders, float $totalSpent): bool {
        return $this->update($id, [
            'total_orders' => $totalOrders,
            'total_spent' => $totalSpent,
            'updated_at' => date('Y-m-d H:i:s')
        ]);
    }
    
    /**
     * Activate/Deactivate user
     */
    public function setUserStatus(int $id, bool $isActive): bool {
        return $this->update($id, ['is_active' => $isActive, 'updated_at' => date('Y-m-d H:i:s')]);
    }
    
    /**
     * Get user statistics
     */
    public function getUserStats(): array {
        $stats = [];
        
        // Total users
        $stats['total'] = $this->count();
        
        // Active users
        $stats['active'] = $this->count(['is_active' => true]);
        
        // Users by provider
        $stmt = $this->db->query("SELECT provider, COUNT(*) as count FROM users GROUP BY provider");
        $stats['by_provider'] = $stmt->fetchAll();
        
        // New users this month
        $stmt = $this->db->query("SELECT COUNT(*) FROM users WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE)");
        $stats['new_this_month'] = $stmt->fetchColumn();
        
        return $stats;
    }
    
    /**
     * Search users
     */
    public function searchUsers(string $query, int $limit = 50): array {
        $sql = "SELECT id, name, email, phone, city, provider, is_active, created_at 
                FROM users 
                WHERE name ILIKE ? OR email ILIKE ? OR phone ILIKE ?
                ORDER BY created_at DESC 
                LIMIT ?";
        
        $searchTerm = '%' . $query . '%';
        return $this->query($sql, [$searchTerm, $searchTerm, $searchTerm, $limit]);
    }
}
?>