<?php
/**
 * Product Controller
 * Handles product display and management
 */

class ProductController {
    
    public function index() {
        try {
            $productModel = new Product();
            
            // Get filters from query parameters
            $filters = [];
            if (isset($_GET['category'])) {
                $filters['category_id'] = $_GET['category'];
            }
            if (isset($_GET['search'])) {
                $filters['search'] = $_GET['search'];
            }
            if (isset($_GET['featured'])) {
                $filters['featured'] = true;
            }
            
            $products = $productModel->getAllProducts($filters);
            
            // Get categories for filter
            $categoryModel = new Category();
            $categories = $categoryModel->getAllCategories();
            
            $data = [
                'title' => 'Products - ' . APP_NAME,
                'products' => $products,
                'categories' => $categories,
                'current_filters' => $filters
            ];
            
            view('products/index', $data);
            
        } catch (Exception $e) {
            error_log("Products page error: " . $e->getMessage());
            view('errors/500');
        }
    }
    
    public function show() {
        try {
            $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
            
            if (!$id) {
                redirect('/products');
                return;
            }
            
            $productModel = new Product();
            $product = $productModel->getProductById($id);
            
            if (!$product) {
                http_response_code(404);
                view('errors/404');
                return;
            }
            
            // Get related products from same category
            $relatedProducts = [];
            if ($product['category_id']) {
                $relatedProducts = $productModel->getProductsByCategory($product['category_id'], 4);
                // Remove current product from related
                $relatedProducts = array_filter($relatedProducts, function($p) use ($id) {
                    return $p['id'] != $id;
                });
            }
            
            $data = [
                'title' => $product['name'] . ' - ' . APP_NAME,
                'product' => $product,
                'related_products' => $relatedProducts
            ];
            
            view('products/show', $data);
            
        } catch (Exception $e) {
            error_log("Product show error: " . $e->getMessage());
            view('errors/500');
        }
    }
}
?>