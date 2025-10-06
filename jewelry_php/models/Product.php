<?php
/**
 * Product Model
 * Handles all product-related database operations
 */

require_once __DIR__ . '/BaseModel.php';

class Product extends BaseModel {
    protected $table = 'products';
    
    /**
     * Get all products with optional filtering
     */
    public function getAllProducts(array $filters = []): array {
        $sql = "SELECT p.*, c.name as category_name FROM products p 
                LEFT JOIN categories c ON p.category_id = c.id 
                WHERE 1=1";
        $params = [];
        
        if (!empty($filters['category_id'])) {
            $sql .= " AND p.category_id = ?";
            $params[] = $filters['category_id'];
        }
        
        if (!empty($filters['featured'])) {
            $sql .= " AND p.featured = ?";
            $params[] = $filters['featured'];
        }
        
        if (!empty($filters['in_stock'])) {
            $sql .= " AND p.in_stock = ?";
            $params[] = $filters['in_stock'];
        }
        
        if (!empty($filters['search'])) {
            $sql .= " AND (p.name ILIKE ? OR p.description ILIKE ?)";
            $searchTerm = '%' . $filters['search'] . '%';
            $params[] = $searchTerm;
            $params[] = $searchTerm;
        }
        
        $sql .= " ORDER BY p.created_at DESC";
        
        if (!empty($filters['limit'])) {
            $sql .= " LIMIT ?";
            $params[] = $filters['limit'];
        }
        
        return $this->query($sql, $params);
    }
    
    /**
     * Get product by ID with category information
     */
    public function getProductById(int $id): ?array {
        $sql = "SELECT p.*, c.name as category_name 
                FROM products p 
                LEFT JOIN categories c ON p.category_id = c.id 
                WHERE p.id = ?";
        
        return $this->queryOne($sql, [$id]);
    }
    
    /**
     * Get featured products
     */
    public function getFeaturedProducts(int $limit = 10): array {
        return $this->getAllProducts(['featured' => true, 'limit' => $limit]);
    }
    
    /**
     * Get products by category
     */
    public function getProductsByCategory(string $categoryId, int $limit = 50): array {
        return $this->getAllProducts(['category_id' => $categoryId, 'limit' => $limit]);
    }
    
    /**
     * Search products
     */
    public function searchProducts(string $query, int $limit = 50): array {
        return $this->getAllProducts(['search' => $query, 'limit' => $limit]);
    }
    
    /**
     * Create new product
     */
    public function createProduct(array $productData): int {
        // Validate required fields
        $requiredFields = ['name', 'price'];
        foreach ($requiredFields as $field) {
            if (empty($productData[$field])) {
                throw new InvalidArgumentException("Field '{$field}' is required");
            }
        }
        
        // Set default values
        $productData['in_stock'] = $productData['in_stock'] ?? true;
        $productData['featured'] = $productData['featured'] ?? false;
        $productData['rating'] = $productData['rating'] ?? 0;
        $productData['reviews_count'] = $productData['reviews_count'] ?? 0;
        $productData['created_at'] = date('Y-m-d H:i:s');
        $productData['updated_at'] = date('Y-m-d H:i:s');
        
        return $this->create($productData);
    }
    
    /**
     * Update product
     */
    public function updateProduct(int $id, array $productData): bool {
        $productData['updated_at'] = date('Y-m-d H:i:s');
        return $this->update($id, $productData);
    }
    
    /**
     * Update product stock status
     */
    public function updateStock(int $id, bool $inStock): bool {
        return $this->update($id, ['in_stock' => $inStock, 'updated_at' => date('Y-m-d H:i:s')]);
    }
    
    /**
     * Update product rating
     */
    public function updateRating(int $id, float $rating, int $reviewsCount): bool {
        return $this->update($id, [
            'rating' => $rating,
            'reviews_count' => $reviewsCount,
            'updated_at' => date('Y-m-d H:i:s')
        ]);
    }
    
    /**
     * Get product statistics
     */
    public function getProductStats(): array {
        $stats = [];
        
        // Total products
        $stats['total'] = $this->count();
        
        // In stock products
        $stats['in_stock'] = $this->count(['in_stock' => true]);
        
        // Featured products
        $stats['featured'] = $this->count(['featured' => true]);
        
        // Out of stock products
        $stats['out_of_stock'] = $this->count(['in_stock' => false]);
        
        return $stats;
    }
}
?>