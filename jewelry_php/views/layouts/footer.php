    <!-- Footer -->
    <footer class="bg-gray-800 text-white mt-16">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
                <!-- Company Info -->
                <div>
                    <h3 class="text-lg font-bold mb-4 jewelry-gold"><?= APP_NAME ?></h3>
                    <p class="text-gray-300">Premium Maharashtrian jewelry crafted with tradition and modern elegance.</p>
                </div>
                
                <!-- Quick Links -->
                <div>
                    <h3 class="text-lg font-bold mb-4">Quick Links</h3>
                    <ul class="space-y-2 text-gray-300">
                        <li><a href="/" class="hover:text-yellow-400">Home</a></li>
                        <li><a href="/products" class="hover:text-yellow-400">Products</a></li>
                        <li><a href="/categories" class="hover:text-yellow-400">Categories</a></li>
                        <li><a href="/cart" class="hover:text-yellow-400">Cart</a></li>
                    </ul>
                </div>
                
                <!-- Customer Service -->
                <div>
                    <h3 class="text-lg font-bold mb-4">Customer Service</h3>
                    <ul class="space-y-2 text-gray-300">
                        <li><a href="#" class="hover:text-yellow-400">Contact Us</a></li>
                        <li><a href="#" class="hover:text-yellow-400">Shipping Info</a></li>
                        <li><a href="#" class="hover:text-yellow-400">Returns</a></li>
                        <li><a href="#" class="hover:text-yellow-400">FAQ</a></li>
                    </ul>
                </div>
                
                <!-- Contact Info -->
                <div>
                    <h3 class="text-lg font-bold mb-4">Contact</h3>
                    <div class="text-gray-300 space-y-2">
                        <p>📞 +91 9999999999</p>
                        <p>📧 info@mrugayajewelry.com</p>
                        <p>📍 Mumbai, Maharashtra</p>
                    </div>
                </div>
            </div>
            
            <div class="border-t border-gray-700 mt-8 pt-8 text-center text-gray-300">
                <p>&copy; <?= date('Y') ?> <?= APP_NAME ?>. All rights reserved. | Powered by PHP</p>
            </div>
        </div>
    </footer>
    
    <!-- JavaScript -->
    <script>
        // Get CSRF token for AJAX requests
        const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
        
        // Helper function for API calls
        function apiCall(url, options = {}) {
            const defaults = {
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': csrfToken
                }
            };
            
            return fetch(url, { ...defaults, ...options })
                .then(response => response.json());
        }
        
        // Add to cart function
        function addToCart(productId, quantity = 1) {
            const formData = new FormData();
            formData.append('product_id', productId);
            formData.append('quantity', quantity);
            formData.append('csrf_token', csrfToken);
            
            fetch('/cart/add', {
                method: 'POST',
                body: formData
            })
            .then(response => {
                if (response.ok) {
                    location.reload(); // Reload to show updated cart count
                } else {
                    alert('Error adding product to cart');
                }
            });
        }
        
        // Simple mobile menu toggle
        function toggleMobileMenu() {
            const menu = document.getElementById('mobile-menu');
            menu.classList.toggle('hidden');
        }
    </script>
</body>
</html>