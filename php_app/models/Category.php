<?php
/**
 * Category Model
 * Handles all category-related database operations
 */

require_once __DIR__ . '/BaseModel.php';

class Category extends BaseModel {
    protected $table = 'categories';
    
    /**
     * Get all categories with product count
     */
    public function getAllCategories(): array {
        $sql = "SELECT c.*, 
                COUNT(p.id) as product_count
                FROM categories c 
                LEFT JOIN products p ON c.id = p.category_id 
                WHERE c.is_active = true
                GROUP BY c.id, c.name, c.description, c.image, c.parent_category_id, 
                         c.is_active, c.sort_order, c.created_at
                ORDER BY c.sort_order ASC, c.name ASC";
        
        return $this->query($sql);
    }
    
    /**
     * Get category by ID
     */
    public function getCategoryById(string $id): ?array {
        $sql = "SELECT c.*, 
                COUNT(p.id) as product_count
                FROM categories c 
                LEFT JOIN products p ON c.id = p.category_id 
                WHERE c.id = ? AND c.is_active = true
                GROUP BY c.id, c.name, c.description, c.image, c.parent_category_id, 
                         c.is_active, c.sort_order, c.created_at";
        
        return $this->queryOne($sql, [$id]);
    }
    
    /**
     * Get main categories (no parent)
     */
    public function getMainCategories(): array {
        $sql = "SELECT c.*, 
                COUNT(p.id) as product_count
                FROM categories c 
                LEFT JOIN products p ON c.id = p.category_id 
                WHERE c.parent_category_id IS NULL AND c.is_active = true
                GROUP BY c.id, c.name, c.description, c.image, c.parent_category_id, 
                         c.is_active, c.sort_order, c.created_at
                ORDER BY c.sort_order ASC, c.name ASC";
        
        return $this->query($sql);
    }
    
    /**
     * Get subcategories by parent ID
     */
    public function getSubcategories(string $parentId): array {
        $sql = "SELECT c.*, 
                COUNT(p.id) as product_count
                FROM categories c 
                LEFT JOIN products p ON c.id = p.category_id 
                WHERE c.parent_category_id = ? AND c.is_active = true
                GROUP BY c.id, c.name, c.description, c.image, c.parent_category_id, 
                         c.is_active, c.sort_order, c.created_at
                ORDER BY c.sort_order ASC, c.name ASC";
        
        return $this->query($sql, [$parentId]);
    }
    
    /**
     * Create new category
     */
    public function createCategory(array $categoryData): string {
        // Validate required fields
        if (empty($categoryData['id']) || empty($categoryData['name'])) {
            throw new InvalidArgumentException("ID and name are required");
        }
        
        // Set default values
        $categoryData['is_active'] = $categoryData['is_active'] ?? true;
        $categoryData['sort_order'] = $categoryData['sort_order'] ?? 0;
        $categoryData['created_at'] = date('Y-m-d H:i:s');
        
        // For categories, we use the provided ID instead of auto-increment
        $fields = array_keys($categoryData);
        $placeholders = str_repeat('?,', count($fields) - 1) . '?';
        
        $sql = "INSERT INTO {$this->table} (" . implode(',', $fields) . ") VALUES ({$placeholders})";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute(array_values($categoryData));
        
        return $categoryData['id'];
    }
    
    /**
     * Update category
     */
    public function updateCategory(string $id, array $categoryData): bool {
        $fields = array_keys($categoryData);
        $setClause = implode(' = ?, ', $fields) . ' = ?';
        
        $sql = "UPDATE {$this->table} SET {$setClause} WHERE id = ?";
        
        $params = array_values($categoryData);
        $params[] = $id;
        
        $stmt = $this->db->prepare($sql);
        return $stmt->execute($params);
    }
    
    /**
     * Delete category (soft delete by setting is_active to false)
     */
    public function deleteCategory(string $id): bool {
        return $this->updateCategory($id, ['is_active' => false]);
    }
    
    /**
     * Get category hierarchy
     */
    public function getCategoryHierarchy(): array {
        $mainCategories = $this->getMainCategories();
        
        foreach ($mainCategories as &$category) {
            $category['subcategories'] = $this->getSubcategories($category['id']);
        }
        
        return $mainCategories;
    }
    
    /**
     * Get category statistics
     */
    public function getCategoryStats(): array {
        $stats = [];
        
        // Total active categories
        $stats['total'] = $this->count(['is_active' => true]);
        
        // Main categories
        $stmt = $this->db->query("SELECT COUNT(*) FROM categories WHERE parent_category_id IS NULL AND is_active = true");
        $stats['main_categories'] = $stmt->fetchColumn();
        
        // Subcategories
        $stmt = $this->db->query("SELECT COUNT(*) FROM categories WHERE parent_category_id IS NOT NULL AND is_active = true");
        $stats['subcategories'] = $stmt->fetchColumn();
        
        return $stats;
    }
}
?>