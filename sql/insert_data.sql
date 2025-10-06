-- MySQL Data Insertion Queries for Mrugaya Jewelry E-commerce Platform
-- Created: 2025-09-30

-- ===========================================
-- 1. CATEGORIES DATA
-- ===========================================

-- Insert main categories
INSERT INTO categories (id, name, description, image, parent_category_id, is_active, sort_order) VALUES
('necklaces', 'Necklaces', 'Traditional Maharashtrian necklaces including Thushi, Mangalsutra, and more', '/categories/necklaces.jpg', NULL, TRUE, 1),
('earrings', 'Earrings', 'Beautiful traditional earrings including Thushi, Jhumka, and Bugadi', '/categories/earrings.jpg', NULL, TRUE, 2),
('bangles', 'Bangles', 'Elegant bangles and bracelets in gold and traditional designs', '/categories/bangles.jpg', NULL, TRUE, 3),
('nath', 'Nath', 'Traditional Maharashtrian nose rings', '/categories/nath.jpg', NULL, TRUE, 4),
('mangalsutra', 'Mangalsutra', 'Sacred marriage necklaces', '/categories/mangalsutra.jpg', NULL, TRUE, 5),
('anklets', 'Anklets', 'Traditional anklets and toe rings', '/categories/anklets.jpg', NULL, TRUE, 6),
('rings', 'Rings', 'Gold and diamond rings', '/categories/rings.jpg', NULL, TRUE, 7),
('pendant-sets', 'Pendant Sets', 'Beautiful pendant sets with chains', '/categories/pendant-sets.jpg', NULL, TRUE, 8);

-- Insert subcategories
INSERT INTO categories (id, name, description, image, parent_category_id, is_active, sort_order) VALUES
('thushi-necklace', 'Thushi Necklace', 'Traditional Thushi necklaces', NULL, 'necklaces', TRUE, 1),
('kolhapuri-saaj', 'Kolhapuri Saaj', 'Traditional Kolhapuri necklaces', NULL, 'necklaces', TRUE, 2),
('thushi-earrings', 'Thushi Earrings', 'Traditional Thushi earrings', NULL, 'earrings', TRUE, 1),
('jhumka', 'Jhumka', 'Bell-shaped traditional earrings', NULL, 'earrings', TRUE, 2),
('bugadi', 'Bugadi', 'Traditional hoop earrings', NULL, 'earrings', TRUE, 3);

-- ===========================================
-- 2. PRODUCTS DATA - NECKLACES
-- ===========================================

INSERT INTO products (name, description, price, original_price, category_id, subcategory_id, material, weight, purity, in_stock, featured, rating, reviews_count, tags, images, specifications) VALUES
-- Thushi Necklaces
('Traditional Gold Thushi Necklace', 'Exquisite traditional gold Thushi necklace handcrafted by master artisans. Features intricate beadwork and authentic Maharashtrian design patterns.', 45000.00, 50000.00, 'necklaces', 'thushi-necklace', 'Gold', '25g', '22K', TRUE, TRUE, 4.8, 45, '["traditional", "thushi", "gold", "handmade", "maharashtrian"]', '["/products/thushi-necklace-1.jpg", "/products/thushi-necklace-1-2.jpg"]', '{"length": "16 inches", "clasp": "Traditional hook", "occasion": "Wedding, Festival"}'),

('Royal Thushi Haar', 'Stunning royal Thushi haar with traditional coral beads and gold work. Perfect for weddings and special occasions.', 65000.00, 72000.00, 'necklaces', 'thushi-necklace', 'Gold', '35g', '22K', TRUE, TRUE, 4.9, 67, '["thushi", "royal", "wedding", "coral", "gold"]', '["/products/thushi-haar-1.jpg", "/products/thushi-haar-2.jpg"]', '{"length": "18 inches", "beads": "Natural coral", "occasion": "Wedding, Engagement"}'),

('Antique Finish Thushi Necklace', 'Beautiful antique finish Thushi necklace with oxidized gold look. Traditional design with modern styling.', 38000.00, 42000.00, 'necklaces', 'thushi-necklace', 'Gold', '22g', '22K', TRUE, FALSE, 4.7, 32, '["antique", "thushi", "oxidized", "traditional"]', '["/products/antique-thushi-1.jpg"]', '{"length": "15 inches", "finish": "Antique oxidized"}'),

-- Kolhapuri Saaj
('Kolhapuri Saaj - Temple Design', 'Authentic Kolhapuri Saaj with intricate temple design. Handcrafted with traditional techniques passed down generations.', 95000.00, 105000.00, 'necklaces', 'kolhapuri-saaj', 'Gold', '55g', '22K', TRUE, TRUE, 5.0, 89, '["kolhapuri", "saaj", "temple", "traditional", "wedding"]', '["/products/kolhapuri-saaj-1.jpg", "/products/kolhapuri-saaj-2.jpg", "/products/kolhapuri-saaj-3.jpg"]', '{"length": "20 inches", "design": "Temple motifs", "occasion": "Wedding, Religious ceremonies"}'),

('Mini Kolhapuri Saaj', 'Elegant mini version of traditional Kolhapuri Saaj. Perfect for daily wear and smaller occasions.', 48000.00, 53000.00, 'necklaces', 'kolhapuri-saaj', 'Gold', '28g', '22K', TRUE, FALSE, 4.6, 28, '["kolhapuri", "mini", "daily wear"]', '["/products/mini-kolhapuri-1.jpg"]', '{"length": "14 inches", "weight": "Lightweight"}'),

-- Mangalsutra
('Traditional Black Beads Mangalsutra', 'Sacred traditional mangalsutra with black beads and gold pendant. Symbol of marital bliss.', 32000.00, 35000.00, 'mangalsutra', NULL, 'Gold', '18g', '22K', TRUE, TRUE, 4.9, 156, '["mangalsutra", "black beads", "traditional", "wedding"]', '["/products/mangalsutra-1.jpg", "/products/mangalsutra-2.jpg"]', '{"length": "24 inches", "beads": "Black beads", "pendant": "Gold vati"}'),

('Diamond Mangalsutra', 'Modern diamond-studded mangalsutra with traditional black beads. Perfect blend of tradition and elegance.', 85000.00, 92000.00, 'mangalsutra', NULL, 'Gold with Diamonds', '22g', '18K', TRUE, TRUE, 4.8, 94, '["mangalsutra", "diamond", "modern", "elegant"]', '["/products/diamond-mangalsutra-1.jpg"]', '{"diamonds": "0.5 carat", "design": "Contemporary traditional"}'),

-- ===========================================
-- 3. PRODUCTS DATA - EARRINGS
-- ===========================================

INSERT INTO products (name, description, price, original_price, category_id, subcategory_id, material, weight, purity, in_stock, featured, rating, reviews_count, tags, images, specifications) VALUES
-- Thushi Earrings
('Traditional Thushi Tops', 'Classic Thushi earring tops with intricate gold work. Lightweight and comfortable for all-day wear.', 15000.00, 17000.00, 'earrings', 'thushi-earrings', 'Gold', '8g', '22K', TRUE, TRUE, 4.7, 123, '["thushi", "tops", "lightweight", "daily wear"]', '["/products/thushi-tops-1.jpg"]', '{"type": "Stud earrings", "closure": "Push back"}'),

('Royal Thushi Earrings with Pearls', 'Elegant Thushi earrings adorned with natural pearls. Perfect for weddings and festivals.', 28000.00, 32000.00, 'earrings', 'thushi-earrings', 'Gold', '12g', '22K', TRUE, TRUE, 4.9, 78, '["thushi", "pearls", "royal", "wedding"]', '["/products/thushi-pearl-1.jpg", "/products/thushi-pearl-2.jpg"]', '{"pearls": "Natural", "drop": "1.5 inches"}'),

-- Jhumka
('Traditional Gold Jhumka', 'Beautiful bell-shaped Jhumka earrings with traditional motifs. Timeless elegance for every occasion.', 22000.00, 25000.00, 'earrings', 'jhumka', 'Gold', '10g', '22K', TRUE, FALSE, 4.6, 89, '["jhumka", "traditional", "bell shape"]', '["/products/jhumka-1.jpg"]', '{"length": "2 inches", "design": "Bell shaped"}'),

('Antique Jhumka with Ruby', 'Stunning antique finish Jhumka with ruby stones. Perfect statement piece for special occasions.', 35000.00, 38000.00, 'earrings', 'jhumka', 'Gold', '14g', '22K', TRUE, TRUE, 4.8, 56, '["jhumka", "antique", "ruby", "statement"]', '["/products/antique-jhumka-ruby-1.jpg"]', '{"stones": "Ruby", "finish": "Antique"}'),

-- Bugadi
('Traditional Gold Bugadi', 'Classic Maharashtrian Bugadi hoop earrings. Simple yet elegant design.', 18000.00, 20000.00, 'earrings', 'bugadi', 'Gold', '9g', '22K', TRUE, FALSE, 4.5, 45, '["bugadi", "hoop", "traditional"]', '["/products/bugadi-1.jpg"]', '{"diameter": "1.5 inches", "type": "Hoop"}'),

('Diamond Studded Bugadi', 'Luxurious diamond-studded Bugadi earrings. Modern twist on traditional design.', 45000.00, 50000.00, 'earrings', 'bugadi', 'Gold', '11g', '18K', TRUE, TRUE, 4.9, 34, '["bugadi", "diamond", "luxury"]', '["/products/diamond-bugadi-1.jpg"]', '{"diamonds": "0.3 carat", "diameter": "1.8 inches"}'),

-- ===========================================
-- 4. PRODUCTS DATA - BANGLES
-- ===========================================

INSERT INTO products (name, description, price, original_price, category_id, subcategory_id, material, weight, purity, in_stock, featured, rating, reviews_count, tags, images, specifications) VALUES
('Traditional Gold Bangles Set of 4', 'Beautiful set of 4 traditional gold bangles with intricate carved designs. Perfect for daily wear.', 85000.00, 92000.00, 'bangles', NULL, 'Gold', '42g', '22K', TRUE, TRUE, 4.8, 167, '["bangles", "set", "traditional", "carved"]', '["/products/gold-bangles-1.jpg", "/products/gold-bangles-2.jpg"]', '{"pieces": "4", "size": "2.4", "design": "Carved"}'),

('Antique Finish Kada Bangles Set of 2', 'Stunning antique finish Kada bangles. Bold and beautiful statement pieces.', 55000.00, 60000.00, 'bangles', NULL, 'Gold', '35g', '22K', TRUE, FALSE, 4.7, 89, '["kada", "antique", "bold"]', '["/products/kada-bangles-1.jpg"]', '{"pieces": "2", "style": "Kada", "finish": "Antique"}'),

('Diamond Cut Bangles Set of 6', 'Elegant diamond-cut pattern bangles. Sparkle with every movement.', 95000.00, 105000.00, 'bangles', NULL, 'Gold', '48g', '22K', TRUE, TRUE, 4.9, 134, '["bangles", "diamond cut", "sparkle", "set"]', '["/products/diamond-cut-bangles-1.jpg"]', '{"pieces": "6", "cut": "Diamond cut", "size": "2.6"}'),

-- ===========================================
-- 5. PRODUCTS DATA - NATH & ANKLETS
-- ===========================================

INSERT INTO products (name, description, price, original_price, category_id, subcategory_id, material, weight, purity, in_stock, featured, rating, reviews_count, tags, images, specifications) VALUES
-- Nath
('Traditional Maharashtrian Nath', 'Authentic Maharashtrian nose ring with pearl drop. Essential bridal jewelry.', 25000.00, 28000.00, 'nath', NULL, 'Gold', '6g', '22K', TRUE, TRUE, 4.8, 98, '["nath", "bridal", "pearl", "traditional"]', '["/products/nath-1.jpg", "/products/nath-2.jpg"]', '{"pearl": "Natural", "chain": "Gold chain"}'),

('Diamond Nath', 'Luxurious diamond-studded Nath. Perfect for modern brides.', 45000.00, 50000.00, 'nath', NULL, 'Gold', '7g', '18K', TRUE, TRUE, 4.9, 67, '["nath", "diamond", "bridal", "luxury"]', '["/products/diamond-nath-1.jpg"]', '{"diamonds": "0.4 carat", "design": "Contemporary"}'),

-- Anklets
('Traditional Gold Anklets Pair', 'Beautiful pair of traditional gold anklets with ghungroo. Melodious and elegant.', 42000.00, 46000.00, 'anklets', NULL, 'Gold', '28g', '22K', TRUE, FALSE, 4.6, 56, '["anklets", "ghungroo", "traditional", "pair"]', '["/products/anklets-1.jpg"]', '{"pieces": "Pair", "bells": "Ghungroo", "size": "9 inches"}'),

('Antique Silver Anklets', 'Elegant antique silver anklets with traditional design. Lightweight and comfortable.', 18000.00, 20000.00, 'anklets', NULL, 'Silver', '35g', '92.5% Pure', TRUE, FALSE, 4.5, 34, '["anklets", "silver", "antique", "lightweight"]', '["/products/silver-anklets-1.jpg"]', '{"metal": "Sterling silver", "finish": "Antique"}'),

-- ===========================================
-- 6. PRODUCTS DATA - RINGS & PENDANT SETS
-- ===========================================

INSERT INTO products (name, description, price, original_price, category_id, subcategory_id, material, weight, purity, in_stock, featured, rating, reviews_count, tags, images, specifications) VALUES
-- Rings
('Traditional Gold Ring', 'Classic gold ring with traditional motif. Perfect for everyday wear.', 12000.00, 14000.00, 'rings', NULL, 'Gold', '4g', '22K', TRUE, FALSE, 4.5, 78, '["ring", "traditional", "daily wear"]', '["/products/gold-ring-1.jpg"]', '{"size": "16", "design": "Traditional motif"}'),

('Diamond Engagement Ring', 'Beautiful solitaire diamond ring. Perfect for engagements and special occasions.', 65000.00, 72000.00, 'rings', NULL, 'Gold', '5g', '18K', TRUE, TRUE, 4.9, 123, '["ring", "diamond", "engagement", "solitaire"]', '["/products/diamond-ring-1.jpg"]', '{"diamond": "0.5 carat", "cut": "Round brilliant"}'),

-- Pendant Sets
('Temple Design Pendant Set', 'Exquisite temple design pendant with matching earrings. Complete jewelry set.', 38000.00, 42000.00, 'pendant-sets', NULL, 'Gold', '16g', '22K', TRUE, TRUE, 4.7, 89, '["pendant", "temple", "set", "earrings"]', '["/products/temple-pendant-1.jpg"]', '{"includes": "Pendant and earrings", "chain": "18 inches"}'),

('Ruby Pendant Set', 'Stunning ruby pendant set with matching earrings. Elegant and timeless.', 55000.00, 60000.00, 'pendant-sets', NULL, 'Gold', '18g', '22K', TRUE, TRUE, 4.8, 67, '["pendant", "ruby", "set", "elegant"]', '["/products/ruby-pendant-1.jpg"]', '{"stones": "Ruby", "includes": "Pendant and earrings"}'');

-- End of data insertion
