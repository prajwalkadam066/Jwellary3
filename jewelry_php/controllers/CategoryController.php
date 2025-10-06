<?php
/**
 * Category Controller
 * Handles category display
 */

class CategoryController {
    
    public function index() {
        try {
            $categoryModel = new Category();
            $categories = $categoryModel->getAllCategories();
            
            $data = [
                'title' => 'Categories - ' . APP_NAME,
                'categories' => $categories
            ];
            
            view('categories/index', $data);
            
        } catch (Exception $e) {
            error_log("Categories page error: " . $e->getMessage());
            view('errors/500');
        }
    }
    
    public function show() {
        try {
            $id = $_GET['id'] ?? '';
            
            if (empty($id)) {
                redirect('/categories');
                return;
            }
            
            $categoryModel = new Category();
            $category = $categoryModel->getCategoryById($id);
            
            if (!$category) {
                http_response_code(404);
                view('errors/404');
                return;
            }
            
            // Get products in this category
            $productModel = new Product();
            $products = $productModel->getProductsByCategory($id, 50);
            
            $data = [
                'title' => $category['name'] . ' - ' . APP_NAME,
                'category' => $category,
                'products' => $products
            ];
            
            view('categories/show', $data);
            
        } catch (Exception $e) {
            error_log("Category show error: " . $e->getMessage());
            view('errors/500');
        }
    }
}
?>