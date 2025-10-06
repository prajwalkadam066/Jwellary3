<?php
/**
 * Home Controller
 * Handles main website pages
 */

class HomeController {
    
    public function index() {
        try {
            // Get featured products
            $productModel = new Product();
            $featuredProducts = $productModel->getFeaturedProducts(8);
            
            // Get main categories
            $categoryModel = new Category();
            $categories = $categoryModel->getMainCategories();
            
            $data = [
                'title' => 'Welcome to ' . APP_NAME,
                'featured_products' => $featuredProducts,
                'categories' => $categories
            ];
            
            view('home/index', $data);
            
        } catch (Exception $e) {
            error_log("Home page error: " . $e->getMessage());
            view('errors/500');
        }
    }
}
?>