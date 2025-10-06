<?php include BASE_PATH . '/views/layouts/header.php'; ?>

<!-- Hero Section -->
<section class="jewelry-gradient text-white py-20">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-4xl md:text-6xl font-bold mb-6">Welcome to <?= APP_NAME ?></h1>
        <p class="text-xl md:text-2xl mb-8">Discover exquisite Maharashtrian jewelry crafted with tradition and elegance</p>
        <a href="/products" class="bg-white text-yellow-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition duration-300">
            Shop Now
        </a>
    </div>
</section>

<!-- Featured Categories -->
<?php if (!empty($categories)): ?>
<section class="py-16">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-3xl font-bold text-center mb-12">Our Collections</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <?php foreach (array_slice($categories, 0, 6) as $category): ?>
                <div class="bg-white rounded-lg shadow-md overflow-hidden jewelry-hover">
                    <a href="/category?id=<?= urlencode($category['id']) ?>">
                        <?php if ($category['image']): ?>
                            <img src="<?= htmlspecialchars($category['image']) ?>" alt="<?= htmlspecialchars($category['name']) ?>" class="w-full h-48 object-cover">
                        <?php else: ?>
                            <div class="w-full h-48 bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
                                <span class="text-4xl">💎</span>
                            </div>
                        <?php endif; ?>
                        <div class="p-6">
                            <h3 class="text-xl font-semibold mb-2"><?= htmlspecialchars($category['name']) ?></h3>
                            <p class="text-gray-600 mb-4"><?= htmlspecialchars($category['description'] ?? '') ?></p>
                            <p class="text-sm text-gray-500"><?= $category['product_count'] ?> products</p>
                        </div>
                    </a>
                </div>
            <?php endforeach; ?>
        </div>
        <div class="text-center mt-8">
            <a href="/categories" class="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-3 rounded-lg font-semibold">
                View All Categories
            </a>
        </div>
    </div>
</section>
<?php endif; ?>

<!-- Featured Products -->
<?php if (!empty($featured_products)): ?>
<section class="py-16 bg-gray-100">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-3xl font-bold text-center mb-12">Featured Products</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <?php foreach ($featured_products as $product): ?>
                <div class="bg-white rounded-lg shadow-md overflow-hidden jewelry-hover">
                    <a href="/product?id=<?= $product['id'] ?>">
                        <?php 
                        $images = is_string($product['images']) ? json_decode($product['images'], true) : $product['images'];
                        $firstImage = $images[0] ?? null;
                        ?>
                        <?php if ($firstImage): ?>
                            <img src="<?= htmlspecialchars($firstImage) ?>" alt="<?= htmlspecialchars($product['name']) ?>" class="w-full h-48 object-cover">
                        <?php else: ?>
                            <div class="w-full h-48 bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
                                <span class="text-4xl">💍</span>
                            </div>
                        <?php endif; ?>
                    </a>
                    <div class="p-4">
                        <h3 class="text-lg font-semibold mb-2">
                            <a href="/product?id=<?= $product['id'] ?>" class="hover:text-yellow-600">
                                <?= htmlspecialchars($product['name']) ?>
                            </a>
                        </h3>
                        <p class="text-gray-600 text-sm mb-3"><?= htmlspecialchars(substr($product['description'] ?? '', 0, 100)) ?>...</p>
                        <div class="flex justify-between items-center">
                            <span class="text-2xl font-bold jewelry-gold">₹<?= number_format($product['price'], 2) ?></span>
                            <?php if ($product['in_stock']): ?>
                                <button onclick="addToCart(<?= $product['id'] ?>)" class="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md text-sm font-semibold">
                                    Add to Cart
                                </button>
                            <?php else: ?>
                                <span class="text-red-500 text-sm font-semibold">Out of Stock</span>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
        <div class="text-center mt-8">
            <a href="/products?featured=1" class="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-3 rounded-lg font-semibold">
                View All Featured Products
            </a>
        </div>
    </div>
</section>
<?php endif; ?>

<!-- Features Section -->
<section class="py-16">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-3xl font-bold text-center mb-12">Why Choose Us</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div class="text-center">
                <div class="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span class="text-2xl">✨</span>
                </div>
                <h3 class="text-xl font-semibold mb-2">Premium Quality</h3>
                <p class="text-gray-600">Handcrafted jewelry with the finest materials and attention to detail</p>
            </div>
            <div class="text-center">
                <div class="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span class="text-2xl">🚚</span>
                </div>
                <h3 class="text-xl font-semibold mb-2">Fast Delivery</h3>
                <p class="text-gray-600">Quick and secure delivery to your doorstep across India</p>
            </div>
            <div class="text-center">
                <div class="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span class="text-2xl">🔒</span>
                </div>
                <h3 class="text-xl font-semibold mb-2">Secure Payment</h3>
                <p class="text-gray-600">Safe and secure payment options with Razorpay integration</p>
            </div>
        </div>
    </div>
</section>

<?php include BASE_PATH . '/views/layouts/footer.php'; ?>