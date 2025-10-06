<?php
/**
 * Order Model
 * Handles all order-related database operations
 */

require_once __DIR__ . '/BaseModel.php';

class Order extends BaseModel {
    protected $table = 'orders';
    
    /**
     * Get all orders with pagination
     */
    public function getAllOrders(int $limit = 50, int $offset = 0): array {
        $sql = "SELECT o.*, u.name as user_name 
                FROM orders o 
                LEFT JOIN users u ON o.user_id = u.id 
                ORDER BY o.created_at DESC 
                LIMIT ? OFFSET ?";
        
        return $this->query($sql, [$limit, $offset]);
    }
    
    /**
     * Get order by ID with items
     */
    public function getOrderById(int $id): ?array {
        $sql = "SELECT o.*, u.name as user_name, u.email as user_email 
                FROM orders o 
                LEFT JOIN users u ON o.user_id = u.id 
                WHERE o.id = ?";
        
        $order = $this->queryOne($sql, [$id]);
        
        if ($order) {
            $order['items'] = $this->getOrderItems($id);
        }
        
        return $order;
    }
    
    /**
     * Get order by order_id
     */
    public function getOrderByOrderId(string $orderId): ?array {
        $sql = "SELECT o.*, u.name as user_name, u.email as user_email 
                FROM orders o 
                LEFT JOIN users u ON o.user_id = u.id 
                WHERE o.order_id = ?";
        
        return $this->queryOne($sql, [$orderId]);
    }
    
    /**
     * Get order items
     */
    public function getOrderItems(int $orderId): array {
        $sql = "SELECT oi.*, p.name as current_product_name, p.price as current_product_price 
                FROM order_items oi 
                LEFT JOIN products p ON oi.product_id = p.id 
                WHERE oi.order_id = ? 
                ORDER BY oi.id";
        
        return $this->query($sql, [$orderId]);
    }
    
    /**
     * Get orders by user ID
     */
    public function getOrdersByUserId(int $userId, int $limit = 50): array {
        $sql = "SELECT * FROM orders 
                WHERE user_id = ? 
                ORDER BY created_at DESC 
                LIMIT ?";
        
        return $this->query($sql, [$userId, $limit]);
    }
    
    /**
     * Create new order
     */
    public function createOrder(array $orderData, array $items = []): int {
        // Validate required fields
        $requiredFields = ['order_id', 'customer_name', 'customer_email', 'customer_phone', 
                          'customer_address', 'subtotal', 'total_amount', 'payment_method'];
        
        foreach ($requiredFields as $field) {
            if (empty($orderData[$field])) {
                throw new InvalidArgumentException("Field '{$field}' is required");
            }
        }
        
        // Set default values
        $orderData['currency'] = $orderData['currency'] ?? 'INR';
        $orderData['payment_status'] = $orderData['payment_status'] ?? 'pending';
        $orderData['order_status'] = $orderData['order_status'] ?? 'confirmed';
        $orderData['handling_fee'] = $orderData['handling_fee'] ?? 0;
        $orderData['created_at'] = date('Y-m-d H:i:s');
        $orderData['updated_at'] = date('Y-m-d H:i:s');
        
        // Begin transaction
        $this->db->beginTransaction();
        
        try {
            // Create order
            $orderId = $this->create($orderData);
            
            // Create order items
            foreach ($items as $item) {
                $this->createOrderItem($orderId, $item);
            }
            
            $this->db->commit();
            return $orderId;
            
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
    
    /**
     * Create order item
     */
    private function createOrderItem(int $orderId, array $itemData): int {
        $requiredFields = ['product_id', 'product_name', 'quantity', 'unit_price', 'total_price'];
        
        foreach ($requiredFields as $field) {
            if (!isset($itemData[$field])) {
                throw new InvalidArgumentException("Item field '{$field}' is required");
            }
        }
        
        $itemData['order_id'] = $orderId;
        $itemData['created_at'] = date('Y-m-d H:i:s');
        
        $stmt = $this->db->prepare("
            INSERT INTO order_items (order_id, product_id, product_name, product_image, 
                                   quantity, unit_price, total_price, created_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $itemData['order_id'],
            $itemData['product_id'],
            $itemData['product_name'],
            $itemData['product_image'] ?? null,
            $itemData['quantity'],
            $itemData['unit_price'],
            $itemData['total_price'],
            $itemData['created_at']
        ]);
        
        return $this->db->lastInsertId();
    }
    
    /**
     * Update order status
     */
    public function updateOrderStatus(int $id, string $status): bool {
        $validStatuses = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
        
        if (!in_array($status, $validStatuses)) {
            throw new InvalidArgumentException("Invalid order status");
        }
        
        return $this->update($id, ['order_status' => $status, 'updated_at' => date('Y-m-d H:i:s')]);
    }
    
    /**
     * Update payment status
     */
    public function updatePaymentStatus(int $id, string $status): bool {
        $validStatuses = ['pending', 'processing', 'completed', 'failed', 'cancelled'];
        
        if (!in_array($status, $validStatuses)) {
            throw new InvalidArgumentException("Invalid payment status");
        }
        
        return $this->update($id, ['payment_status' => $status, 'updated_at' => date('Y-m-d H:i:s')]);
    }
    
    /**
     * Get order statistics
     */
    public function getOrderStats(): array {
        $stats = [];
        
        // Total orders
        $stats['total'] = $this->count();
        
        // Orders by status
        $stmt = $this->db->query("SELECT order_status, COUNT(*) as count FROM orders GROUP BY order_status");
        $stats['by_status'] = $stmt->fetchAll();
        
        // Orders by payment status
        $stmt = $this->db->query("SELECT payment_status, COUNT(*) as count FROM orders GROUP BY payment_status");
        $stats['by_payment_status'] = $stmt->fetchAll();
        
        // Total revenue
        $stmt = $this->db->query("SELECT SUM(total_amount) FROM orders WHERE payment_status = 'completed'");
        $stats['total_revenue'] = $stmt->fetchColumn() ?: 0;
        
        // Today's orders
        $stmt = $this->db->query("SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURRENT_DATE");
        $stats['today'] = $stmt->fetchColumn();
        
        // This month's orders
        $stmt = $this->db->query("SELECT COUNT(*) FROM orders WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)");
        $stats['this_month'] = $stmt->fetchColumn();
        
        return $stats;
    }
    
    /**
     * Search orders
     */
    public function searchOrders(string $query, int $limit = 50): array {
        $sql = "SELECT o.*, u.name as user_name 
                FROM orders o 
                LEFT JOIN users u ON o.user_id = u.id 
                WHERE o.order_id ILIKE ? OR o.customer_name ILIKE ? OR o.customer_email ILIKE ?
                ORDER BY o.created_at DESC 
                LIMIT ?";
        
        $searchTerm = '%' . $query . '%';
        return $this->query($sql, [$searchTerm, $searchTerm, $searchTerm, $limit]);
    }
}
?>